import type { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import { jwt_secret_key } from "../secrets"
import type { AuthTokenPayload } from "../types/auth.types"

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ success: false, message: "No token provided" })
    }

    const token = authHeader.split(" ")[1]

    if (!token) {
        return res.status(401).json({ success: false, message: "The user is not logged in" })
    }

    if (!jwt_secret_key) {
        return res.status(500).json({ success: false, message: "No jwt secret key provided" })
    }

    let decode

    try {
        decode = jwt.verify(token, jwt_secret_key) as AuthTokenPayload
    } catch {
        return res.status(401).json({ success: false, message: "Token is invalid" })
    }

    if (typeof decode === "string" || !decode.userId) {
        return res.status(401).json({ success: false, message: "Token is invalid" })
    }

    req.userId = decode.userId
    req.username = decode.username

    next()
}
