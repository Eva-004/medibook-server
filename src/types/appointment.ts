import { ObjectId } from "mongodb";

// Appointment collection-এর data structure
export interface Appointment {
    _id?: ObjectId;
    patientId: string;
    doctorId: string;
    appointmentDate: string;
    timeSlot: string;
    reason: string;
    paymentStatus?: "unpaid" | "paid";
    status: "pending" | "approved" | "rejected" | "completed";
    createdAt: Date;
    updatedAt: Date;
}