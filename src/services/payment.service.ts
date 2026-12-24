import { ObjectId } from "mongodb";
import { appointmentCollection } from "../models/appointment.model.js";
import { paymentCollection } from "../models/payment.model.js";
import { stripe } from "../config/stripe.js";
import Stripe from "stripe";

// Approved appointment-এর জন্য Stripe Checkout session তৈরি করে
export const createCheckoutSession = async (
    patientId: string,
    appointmentId: string
) => {
    if (!ObjectId.isValid(appointmentId)) {
        throw new Error("Invalid appointment ID");
    }

    const appointment = await appointmentCollection.findOne({
        _id: new ObjectId(appointmentId),
        patientId,
    });

    if (!appointment) {
        throw new Error("Appointment not found");
    }

    if (appointment.status !== "approved") {
        throw new Error("Appointment must be approved before payment");
    }

    if (appointment.paymentStatus === "paid") {
        throw new Error("Appointment is already paid");
    }

    const existingPayment = await paymentCollection.findOne({
        appointmentId,
        status: "paid",
    });

    if (existingPayment) {
        throw new Error("Appointment is already paid");
    }

    // আপাতত appointment fee 1000 BDT রাখা হয়েছে
    const amount = 1000;

    const session = await stripe.checkout.sessions.create({
        mode: "payment",

        line_items: [
            {
                price_data: {
                    currency: "bdt",
                    product_data: {
                        name: "Doctor Appointment",
                        description: `Appointment on ${appointment.appointmentDate}`,
                    },
                    unit_amount: amount * 100,
                },
                quantity: 1,
            },
        ],
        metadata: {
            appointmentId,
            patientId,
            doctorId: appointment.doctorId,
        },
        success_url: `${process.env.CLIENT_URL}/dashboard/patient/appointments?payment=success`,
        cancel_url: `${process.env.CLIENT_URL}/dashboard/patient/appointments?payment=cancelled`,
    });

    await paymentCollection.insertOne({
        appointmentId,
        patientId,
        doctorId: appointment.doctorId,
        amount,
        currency: "bdt",
        stripeSessionId: session.id,
        status: "pending",
        createdAt: new Date(),
        updatedAt: new Date(),
    });

    return { url: session.url };
};

// Stripe webhook থেকে payment verify করে database update করে
export const handleSuccessfulPayment = async (
    sessionId: string,
    metadata: Record<string, string>
) => {
    const payment = await paymentCollection.findOne({
        stripeSessionId: sessionId,
    });

    if (!payment || payment.status === "paid") return;

    await paymentCollection.updateOne(
        { _id: payment._id, status: "pending" },
        {
            $set: {
                status: "paid",
                updatedAt: new Date(),
            },
        }
    );

    await appointmentCollection.updateOne(
        {
            _id: new ObjectId(metadata.appointmentId),
            patientId: metadata.patientId,
        },
        {
            $set: {
                paymentStatus: "paid",
                updatedAt: new Date(),
            },
        }
    );
};

// Logged-in patient-এর payment history আনে
export const getPaymentHistory = async (patientId: string) => {
    return paymentCollection
        .find({ patientId })
        .sort({ createdAt: -1 })
        .toArray();
};