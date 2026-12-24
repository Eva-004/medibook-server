import { ObjectId } from "mongodb";
import { db } from "../config/db.js";
import { appointmentCollection } from "../models/appointment.model.js";
import { doctorCollection } from "../models/doctor.model.js";
import { AppointmentInput } from "../validations/appointment.validation.js";

// Patient appointment request তৈরি করে
export const createAppointment = async (
    patientId: string,
    data: AppointmentInput
) => {
    if (!ObjectId.isValid(data.doctorId)) {
        throw new Error("Invalid doctor ID");
    }

    const doctor = await doctorCollection.findOne({
        _id: new ObjectId(data.doctorId),
    });

    if (!doctor) throw new Error("Doctor not found");

    const date = new Date(`${data.appointmentDate}T12:00:00`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== data.appointmentDate ||
        data.appointmentDate <= new Date().toLocaleDateString("en-CA")
    ) {
        throw new Error("Please select a future date");
    }

    const day = date.toLocaleDateString("en-US", {
        weekday: "long",
    });

    if (!doctor.availableDays?.includes(day)) {
        throw new Error("Doctor is not available on this day");
    }

    if (!doctor.timeSlots?.includes(data.timeSlot)) {
        throw new Error("Invalid time slot");
    }

    // Doctor profile ID নয়, auth user ID appointment-এ save হয়
    const appointment = {
        ...data,
        doctorId: doctor.userId,
        patientId,
        status: "pending" as const,
        paymentStatus: "unpaid" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const result = await appointmentCollection.insertOne(appointment);

    return appointmentCollection.findOne({
        _id: result.insertedId,
    });
};

// Appointment-এর সঙ্গে user name ও email যুক্ত করে
const attachUserDetails = async (appointments: any[]) => {
    const userIds = [
        ...new Set(
            appointments.flatMap((item) => [
                item.patientId,
                item.doctorId,
            ])
        ),
    ];

    const userCollection = db.collection("user");

    const userQueries = userIds.flatMap((id) => [
        { id },
        {
            _id: ObjectId.isValid(id)
                ? new ObjectId(id)
                : id,
        },
    ]);

    const users = await userCollection
        .find({ $or: userQueries })
        .toArray();

    const userMap = new Map<string, any>();

    users.forEach((user) => {
        const id = user.id || user._id?.toString();
        if (id) userMap.set(id, user);
    });

    return appointments.map((appointment) => ({
        ...appointment,
        patientName:
            userMap.get(appointment.patientId)?.name || "Patient",
        patientEmail:
            userMap.get(appointment.patientId)?.email || "",
        doctorName:
            userMap.get(appointment.doctorId)?.name || "Doctor",
        doctorEmail:
            userMap.get(appointment.doctorId)?.email || "",
    }));
};

// Logged-in patient অথবা doctor-এর appointment list আনে
export const getMyAppointments = async (
    userId: string,
    role: string
) => {
    const filter =
        role === "doctor"
            ? { doctorId: userId }
            : { patientId: userId };

    const appointments = await appointmentCollection
        .find(filter)
        .sort({ appointmentDate: 1, createdAt: -1 })
        .toArray();

    return attachUserDetails(appointments);
};

// Doctor appointment status update করে
export const updateAppointmentStatus = async (
    appointmentId: string,
    doctorId: string,
    status: "approved" | "rejected" | "completed"
) => {
    if (!ObjectId.isValid(appointmentId)) {
        throw new Error("Invalid appointment ID");
    }

    const appointment = await appointmentCollection.findOne({
        _id: new ObjectId(appointmentId),
        doctorId,
    });

    if (!appointment) {
        throw new Error("Appointment not found");
    }

    const validTransition =
        appointment.status === "pending"
            ? status === "approved" || status === "rejected"
            : appointment.status === "approved" && status === "completed";

    if (!validTransition) {
        throw new Error("Invalid appointment status transition");
    }

    await appointmentCollection.updateOne(
        { _id: appointment._id },
        {
            $set: {
                status,
                updatedAt: new Date(),
            },
        }
    );

    return appointmentCollection.findOne({
        _id: appointment._id,
    });
};