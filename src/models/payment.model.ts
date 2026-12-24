import { Collection } from "mongodb";
import { db } from "../config/db.js";
import { Payment } from "../types/payment.js";

// Payment collection তৈরি করে
export const paymentCollection: Collection<Payment> =
    db.collection<Payment>("payments");