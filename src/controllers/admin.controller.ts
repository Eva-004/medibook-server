import { Request, Response } from "express";
import {
    getAllUsers,
    changeUserRole,
    toggleUserBlock,
    getAllPayments,
} from "../services/admin.service.js";

// সব user দেখায়
export const allUsers = async (_req: Request, res: Response) => {
    try {
        const adminId = res.locals.user.id;

        const data = await getAllUsers(adminId);

        res.status(200).json({
            success: true,
            data,
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Failed to load users",
        });
    }
};

// User role update করে
export const updateUserRole = async (
    req: Request,
    res: Response
) => {
    try {
        const { role } = req.body;

        if (!["patient", "doctor", "admin"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role",
            });
        }

        const userId = req.params.id;

        if (userId === res.locals.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot change your own role",
            });
        }

        if (typeof userId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const data = await changeUserRole(userId, role);

        res.status(200).json({
            success: true,
            message: "User role updated",
            data,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

// User block/unblock করে
export const blockUser = async (
    req: Request,
    res: Response
) => {
    try {
        const { isBlocked } = req.body;

        if (typeof isBlocked !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Invalid block status",
            });
        }

        if (req.params.id === res.locals.user.id) {
            return res.status(400).json({
                success: false,
                message: "You cannot block yourself",
            });
        }

        const userId = req.params.id;

        if (typeof userId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID",
            });
        }

        const data = await toggleUserBlock(userId, isBlocked);

        res.status(200).json({
            success: true,
            message: isBlocked
                ? "User blocked successfully"
                : "User unblocked successfully",
            data,
        });
    } catch (error: any) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

// সব payment দেখায়
export const allPayments = async (
    _req: Request,
    res: Response
) => {
    try {
        const data = await getAllPayments();

        res.status(200).json({
            success: true,
            data,
        });
    } catch {
        res.status(500).json({
            success: false,
            message: "Failed to load payments",
        });
    }
};