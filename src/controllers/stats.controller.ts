import type { Request, Response } from "express"
import { statsForUser } from "../models/stats.model"

export const getStats = async (req: Request, res: Response) => {
    if (!req.userId) {
        return res.status(401).json({ success: false, message: "The user is not logged in" })
    }

    try {
        const stats = await statsForUser(req.userId)
        return res.status(200).json({ success: true, stats })
    } catch {
        return res.status(500).json({ success: false, message: "Error connecting to db" })
    }
}
