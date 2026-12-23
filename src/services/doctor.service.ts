import { ObjectId, Filter } from "mongodb";
import { doctorCollection } from "../models/doctor.model.js";
import { Doctor } from "../types/doctor.js";
import { DoctorInput } from "../validations/doctor.validation.js";

// Contains MongoDB operations for creating, retrieving, and updating doctor profiles.

// Creates a new doctor profile for the authenticated doctor.
export const createDoctorProfile = async (
    userId: string,
    data: DoctorInput
) => {
    const existingDoctor = await doctorCollection.findOne({ userId });

    if (existingDoctor) {
        throw new Error("Doctor profile already exists");
    }

    const doctor: Doctor = {
        userId,
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const result = await doctorCollection.insertOne(doctor);

    return doctorCollection.findOne({ _id: result.insertedId });
};

// Retrieves doctors with search, specialization filter, and pagination.
export const getDoctors = async (
    search: string,
    specialization: string,
    page: number,
    limit: number
) => {
    const filter: Filter<Doctor> = {};

    if (search) {
        filter.specialization = { $regex: search, $options: "i" };
    }

    if (specialization) {
        filter.specialization = {
            $regex: `^${specialization}$`,
            $options: "i",
        };
    }

    const skip = (page - 1) * limit;

    const [doctors, total] = await Promise.all([
        doctorCollection.find(filter).skip(skip).limit(limit).toArray(),
        doctorCollection.countDocuments(filter),
    ]);

    return {
        doctors,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

// Finds a doctor using their MongoDB ID.
export const getDoctorById = async (id: string) => {
    if (!ObjectId.isValid(id)) return null;

    return doctorCollection.findOne({ _id: new ObjectId(id) });
};

// Retrieves the logged-in doctor's profile.
export const getMyDoctorProfile = async (userId: string) => {
    return doctorCollection.findOne({ userId });
};

// Updates the logged-in doctor's profile.
export const updateDoctorProfile = async (
    userId: string,
    data: DoctorInput
) => {
    await doctorCollection.updateOne(
        { userId },
        {
            $set: {
                ...data,
                updatedAt: new Date(),
            },
        }
    );

    return doctorCollection.findOne({ userId });
};