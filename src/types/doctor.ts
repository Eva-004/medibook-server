import { ObjectId } from "mongodb";

// Defines the Doctor profile structure and doctor listing query types.
export interface Doctor {
    _id?: ObjectId;
    userId: string;
    specialization: string;
    qualification: string;
    experience: number;
    consultationFee: number;
    bio: string;
    image?: string;
     chamber?: string;
    availableDays?: string[];
    timeSlots?: string[];
    createdAt: Date;
    updatedAt: Date;
}

export interface DoctorQuery {
    search?: string;
    specialization?: string;
    page: number;
    limit: number;
}