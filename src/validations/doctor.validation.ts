import { z } from "zod";

// Validates doctor profile data before saving or updating it.
export const doctorSchema = z.object({
    specialization: z.string().min(2, "Specialization is required"),
    qualification: z.string().min(2, "Qualification is required"),
    experience: z.coerce.number().min(0),
    consultationFee: z.coerce.number().min(0),
    bio: z.string().min(10, "Bio must be at least 10 characters"),
    image: z.string().url("Enter a valid image URL").optional().or(z.literal("")),
    availableDays: z.array(z.string()).default([]),
    timeSlots: z.array(z.string()).default([]),
    chamber: z.string().min(5, "Chamber address is required"),
});

export type DoctorInput = z.infer<typeof doctorSchema>;