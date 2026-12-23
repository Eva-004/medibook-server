import { Router } from "express";
import {
    bookAppointment,
    myAppointments,
    changeAppointmentStatus,
} from "../controllers/appointment.controller.js";
import {
    requireAuth,
    requireDoctor,
} from "../middleware/auth.middleware.js";

const router = Router();

// Patient appointment create এবং নিজের list দেখতে পারবে
router.post("/", requireAuth, bookAppointment);
router.get("/my", requireAuth, myAppointments);

// শুধু doctor appointment status update করতে পারবে
router.patch("/:id/status", requireAuth, requireDoctor, changeAppointmentStatus);

export default router;