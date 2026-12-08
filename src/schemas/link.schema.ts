import z from "zod"

export const createLinkSchema = z.object({
    url: z.string().trim().max(2048).refine((value) => {
        try {
            const parsed = new URL(value)
            return parsed.protocol === "http:" || parsed.protocol === "https:"
        } catch {
            return false
        }
    }, "Enter an http or https url"),
    title: z.string().trim().max(80).optional(),
    code: z.string().trim().min(3).max(16).regex(/^[a-zA-Z0-9_-]+$/).optional(),
})
