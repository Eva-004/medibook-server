import { RequestHandler } from "express";
import {
    createDoctorProfile,
    getDoctors,
    getDoctorById,
    getMyDoctorProfile,
    updateDoctorProfile,
} from "../services/doctor.service.js";
import { doctorSchema } from "../validations/doctor.validation.js";

// Handles doctor API requests, validates input, and sends responses.

// Creates a doctor profile after validating request data.
export const createProfile: RequestHandler = async (req, res) => {
    try {
        const validation = doctorSchema.safeParse(req.body);

        if (!validation.success) {
            res.status(400).json({
                success: false,
                message: validation.error.issues[0].message,
            });
            return;
        }

        const doctor = await createDoctorProfile(
            res.locals.user.id,
            validation.data
        );

        res.status(201).json({
            success: true,
            message: "Doctor profile created successfully",
            data: doctor,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Something went wrong",
        });
    }
};

// Updates the logged-in doctor's profile.
export const updateProfile: RequestHandler = async (req, res) => {
    try {
        const validation = doctorSchema.safeParse(req.body);

        if (!validation.success) {
            res.status(400).json({
                success: false,
                message: validation.error.issues[0].message,
            });
            return;
        }

        const doctor = await updateDoctorProfile(
            res.locals.user.id,
            validation.data
        );

        if (!doctor) {
            res.status(404).json({
                success: false,
                message: "Doctor profile not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Doctor profile updated successfully",
            data: doctor,
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Failed to update doctor profile",
        });
    }
};

// Returns the logged-in doctor's profile.
export const getMyProfile: RequestHandler = async (_req, res) => {
    try {
        const doctor = await getMyDoctorProfile(res.locals.user.id);

        res.status(200).json({
            success: true,
            data: doctor,
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Failed to get doctor profile",
        });
    }
};

// Returns the public doctor list with filters and pagination.
export const getAllDoctors: RequestHandler = async (req, res) => {
    try {
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 8));

        const result = await getDoctors(
            String(req.query.search || ""),
            String(req.query.specialization || ""),
            page,
            limit
        );

        res.status(200).json({
            success: true,
            ...result,
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Failed to get doctors",
        });
    }
};

// Returns details of a specific doctor.
export const getDoctorDetails: RequestHandler = async (req, res) => {
    try {
        const doctorId = Array.isArray(req.params.id)
            ? req.params.id[0]
            : req.params.id;

        const doctor = await getDoctorById(doctorId);

        if (!doctor) {
            res.status(404).json({
                success: false,
                message: "Doctor not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: doctor,
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Failed to get doctor details",
        });
    }
};