import { Collection } from "mongodb";
import { db } from "../config/db.js";
import { Appointment } from "../types/appointment.js";

// Appointment database collection
export const appointmentCollection: Collection<Appointment> =
    db.collection<Appointment>("appointments");

// Active appointment-এর একই slot duplicate হওয়া আটকায়
export const ensureAppointmentIndexes = async () => {
    await appointmentCollection.createIndex(
        {
            doctorId: 1,
            appointmentDate: 1,
            timeSlot: 1,
        },
        {
            unique: true,
            partialFilterExpression: {
                status: { $in: ["pending", "approved"] },
            },
            name: "unique_active_doctor_slot",
        }
    );
};