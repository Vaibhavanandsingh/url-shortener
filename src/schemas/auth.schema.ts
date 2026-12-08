import z from "zod"

export const UserSchema = z.object({
    username: z.string().trim().min(3).max(20),
    password: z.string().min(6).max(72),
})
