import { Collection } from "mongodb";
import { db } from "../config/db.js";
import { Doctor } from "../types/doctor.js";

// Provides access to the doctors collection in MongoDB.
export const doctorCollection: Collection<Doctor> =
    db.collection<Doctor>("doctors");