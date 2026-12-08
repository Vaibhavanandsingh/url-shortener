import type { Request, Response } from "express"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { UserSchema } from "../schemas/auth.schema"
import { createUserInDb, findUserUsingUsername } from "../models/user.model"
import { jwt_secret_key } from "../secrets"
import type { AuthTokenPayload } from "../types/auth.types"

const signToken = (userId: number, username: string) => {
    if (!jwt_secret_key) {
        return null
    }

    const tokenPayload = { userId, username } as AuthTokenPayload
    return jwt.sign(tokenPayload, jwt_secret_key)
}

export const signup = async (req: Request, res: Response) => {
    const result = UserSchema.safeParse(req.body)

    if (!result.success) {
        return res.status(400).json({ success: false, message: "Invalid credentials" })
    }

    const { username, password } = result.data

    let passwordHash

    try {
        passwordHash = await bcrypt.hash(password, 10)
    } catch {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }

    let existing

    try {
        existing = await findUserUsingUsername(username)
    } catch {
        return res.status(500).json({ success: false, message: "Error connecting to db" })
    }

    if (existing) {
        return res.status(400).json({ success: false, message: "This username already exists" })
    }

    let user

    try {
        user = await createUserInDb(username, passwordHash)
    } catch {
        return res.status(500).json({ success: false, message: "Error connecting to db" })
    }

    const token = signToken(user.id, user.username)

    if (!token) {
        return res.status(500).json({ success: false, message: "No jwt secret key provided" })
    }

    return res.status(200).json({ success: true, message: "User signup complete", token, username: user.username })
}

export const signin = async (req: Request, res: Response) => {
    const result = UserSchema.safeParse(req.body)

    if (!result.success) {
        return res.status(400).json({ success: false, message: "Invalid credentials" })
    }

    const { username, password } = result.data

    let user

    try {
        user = await findUserUsingUsername(username)
    } catch {
        return res.status(500).json({ success: false, message: "Error connecting to db" })
    }

    if (!user) {
        return res.status(400).json({ success: false, message: "User with this username does not exist" })
    }

    let isPasswordCorrect

    try {
        isPasswordCorrect = await bcrypt.compare(password, user.password)
    } catch {
        return res.status(500).json({ success: false, message: "Internal server error" })
    }

    if (!isPasswordCorrect) {
        return res.status(400).json({ success: false, message: "Incorrect password" })
    }

    const token = signToken(user.id, user.username)

    if (!token) {
        return res.status(500).json({ success: false, message: "No jwt secret key provided" })
    }

    return res.status(200).json({ success: true, message: "User signed in", token, username: user.username })
}
