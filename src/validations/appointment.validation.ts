import { z } from "zod";

// Patient appointment booking-এর input validate করে
export const appointmentSchema = z.object({
    doctorId: z.string().min(1, "Doctor is required"),
    appointmentDate: z.string().min(1, "Date is required"),
    timeSlot: z.string().min(1, "Time slot is required"),
    reason: z.string().min(5, "Please enter a valid reason"),
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;