import { ObjectId } from "mongodb";

export interface Payment {
    _id?: ObjectId;
    appointmentId: string;
    patientId: string;
    doctorId: string;
    amount: number;
    currency: string;
    stripeSessionId: string;
    status: "pending" | "paid" | "failed";
    createdAt: Date;
    updatedAt: Date;
}