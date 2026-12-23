import { Router } from "express";
import {
    createProfile,
    updateProfile,
    getMyProfile,
    getAllDoctors,
    getDoctorDetails,
} from "../controllers/doctor.controller.js";
import {
    requireAuth,
    requireDoctor,
} from "../middleware/auth.middleware.js";

// Defines public and protected API endpoints for doctor management.
const router = Router();

router.get("/", getAllDoctors);
router.get("/profile/me", requireAuth, requireDoctor, getMyProfile);
router.post("/profile", requireAuth, requireDoctor, createProfile);
router.patch("/profile", requireAuth, requireDoctor, updateProfile);
router.get("/:id", getDoctorDetails);

export default router;