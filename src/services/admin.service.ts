import { ObjectId } from "mongodb";
import { db } from "../config/db.js";
import { paymentCollection } from "../models/payment.model.js";

// সব user-এর list আনে
export const getAllUsers = async (adminId: string) => {
    const users = await db.collection("user")
        .find(
            { id: { $ne: adminId } },
            {
                projection: {
                    name: 1,
                    email: 1,
                    role: 1,
                    image: 1,
                    createdAt: 1,
                    isBlocked: 1,
                },
            }
        )
        .sort({ createdAt: -1 })
        .toArray();

    return users.map((user) => ({
        ...user,
        _id: user.id || user._id.toString(),
    }));
};

// User-এর role পরিবর্তন করে
export const changeUserRole = async (
    userId: string,
    role: "patient" | "doctor" | "admin"
) => {
    const result = await db.collection("user").updateOne(
        { id: userId },
        {
            $set: {
                role,
                updatedAt: new Date(),
            },
        }
    );

    if (!result.matchedCount) {
        throw new Error("User not found");
    }

    return db.collection("user").findOne({ id: userId });
};

// User block অথবা unblock করে
export const toggleUserBlock = async (
    userId: string,
    isBlocked: boolean
) => {
    const result = await db.collection("user").updateOne(
        { id: userId },
        {
            $set: {
                isBlocked,
                updatedAt: new Date(),
            },
        }
    );

    if (!result.matchedCount) {
        throw new Error("User not found");
    }

    return db.collection("user").findOne({ id: userId });
};

// সব payment-এর সঙ্গে patient ও doctor-এর তথ্য যুক্ত করে
export const getAllPayments = async () => {
    const payments = await paymentCollection
        .find({})
        .sort({ createdAt: -1 })
        .toArray();

    const userIds = [
        ...new Set(
            payments.flatMap((payment) => [
                payment.patientId,
                payment.doctorId,
            ])
        ),
    ];

    const objectIds = userIds
        .filter((id) => ObjectId.isValid(id))
        .map((id) => new ObjectId(id));

    const users = await db.collection("user")
        .find({
            $or: [
                { id: { $in: userIds } },
                { _id: { $in: objectIds } },
            ],
        })
        .toArray();

    const userMap = new Map<string, any>();

    users.forEach((user) => {
        if (user.id) {
            userMap.set(user.id, user);
        }

        userMap.set(user._id.toString(), user);
    });

    return payments.map((payment) => ({
        ...payment,
        patientName:
            userMap.get(payment.patientId)?.name || "Patient",
        patientEmail:
            userMap.get(payment.patientId)?.email || "",
        doctorName:
            userMap.get(payment.doctorId)?.name || "Doctor",
    }));
};