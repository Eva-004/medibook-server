import { RequestHandler } from "express";
import { appointmentSchema } from "../validations/appointment.validation.js";
import {
    createAppointment,
    getMyAppointments,
    updateAppointmentStatus,
} from "../services/appointment.service.js";

// Patient appointment request submit করে
export const bookAppointment: RequestHandler = async (req, res) => {
    try {
        const parsed = appointmentSchema.safeParse(req.body);

        if (!parsed.success) {
            res.status(400).json({
                success: false,
                message: parsed.error.issues[0].message,
            });
            return;
        }

        const appointment = await createAppointment(
            res.locals.user.id,
            parsed.data
        );

        res.status(201).json({
            success: true,
            message: "Appointment booked successfully",
            data: appointment,
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Booking failed",
        });
    }
};

// Logged-in user-এর নিজের appointment list আনে
export const myAppointments: RequestHandler = async (_req, res) => {
    try {
        const appointments = await getMyAppointments(
            res.locals.user.id,
            res.locals.user.role
        );

        res.status(200).json({
            success: true,
            data: appointments,
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Failed to fetch appointments",
        });
    }
};

// Doctor appointment approve, reject অথবা complete করে
export const changeAppointmentStatus: RequestHandler = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["approved", "rejected", "completed"].includes(status)) {
            res.status(400).json({
                success: false,
                message: "Invalid appointment status",
            });
            return;
        }

        const appointment = await updateAppointmentStatus(
            req.params.id as string,
            res.locals.user.id,
            status
        );

        res.status(200).json({
            success: true,
            message: "Appointment status updated",
            data: appointment,
        });
    } catch (error) {
        const isDuplicate =
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === 11000;

        res.status(isDuplicate ? 409 : 400).json({
            success: false,
            message: isDuplicate
                ? "This time slot is already booked"
                : error instanceof Error
                    ? error.message
                    : "Booking failed",
        });
    }
};