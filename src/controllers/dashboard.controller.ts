import { Request, Response } from "express";
import { getDashboardStats } from "../services/dashboard.service.js";

// Logged-in user-এর dashboard statistics পাঠায়
export const dashboardStats = async (
    _req: Request,
    res: Response
) => {
    try {
        const data = await getDashboardStats(
            res.locals.user.id,
            res.locals.user.role
        );

        res.status(200).json({
            success: true,
            data,
        });
    } catch (error) {
        console.error("Dashboard stats error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load dashboard statistics",
        });
    }
};