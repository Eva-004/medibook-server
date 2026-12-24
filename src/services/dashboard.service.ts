import { db } from "../config/db.js";
import { appointmentCollection } from "../models/appointment.model.js";
import { paymentCollection } from "../models/payment.model.js";

// Role অনুযায়ী dashboard statistics তৈরি করে
export const getDashboardStats = async (
    userId: string,
    role: string
) => {
    const userCollection = db.collection("user");

    if (role === "patient") {
        const filter = { patientId: userId };

        const [
            totalAppointments,
            pendingAppointments,
            approvedAppointments,
            completedAppointments,
            paidPayments,
        ] = await Promise.all([
            appointmentCollection.countDocuments(filter),
            appointmentCollection.countDocuments({
                ...filter,
                status: "pending",
            }),
            appointmentCollection.countDocuments({
                ...filter,
                status: "approved",
            }),
            appointmentCollection.countDocuments({
                ...filter,
                status: "completed",
            }),
            paymentCollection.find({
                patientId: userId,
                status: "paid",
            }).toArray(),
        ]);

        return {
            totalAppointments,
            pendingAppointments,
            approvedAppointments,
            completedAppointments,
            totalPaid: paidPayments.reduce(
                (sum, payment) => sum + payment.amount,
                0
            ),
        };
    }

    if (role === "doctor") {
        const filter = { doctorId: userId };

        const [
            totalAppointments,
            pendingAppointments,
            approvedAppointments,
            completedAppointments,
            paidPayments,
        ] = await Promise.all([
            appointmentCollection.countDocuments(filter),
            appointmentCollection.countDocuments({
                ...filter,
                status: "pending",
            }),
            appointmentCollection.countDocuments({
                ...filter,
                status: "approved",
            }),
            appointmentCollection.countDocuments({
                ...filter,
                status: "completed",
            }),
            paymentCollection.find({
                doctorId: userId,
                status: "paid",
            }).toArray(),
        ]);

        return {
            totalAppointments,
            pendingAppointments,
            approvedAppointments,
            completedAppointments,
            totalEarnings: paidPayments.reduce(
                (sum, payment) => sum + payment.amount,
                0
            ),
        };
    }

    if (role === "admin") {
        const [
            totalUsers,
            totalDoctors,
            totalPatients,
            totalAppointments,
            totalPayments,
            paidPayments,
        ] = await Promise.all([
            userCollection.countDocuments(),
            userCollection.countDocuments({ role: "doctor" }),
            userCollection.countDocuments({ role: "patient" }),
            appointmentCollection.countDocuments(),
            paymentCollection.countDocuments(),
            paymentCollection.find({ status: "paid" }).toArray(),
        ]);

        return {
            totalUsers,
            totalDoctors,
            totalPatients,
            totalAppointments,
            totalPayments,
            totalRevenue: paidPayments.reduce(
                (sum, payment) => sum + payment.amount,
                0
            ),
        };
    }

    throw new Error("Invalid user role");
};