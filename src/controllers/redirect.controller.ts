import type { Request, Response } from "express"
import { findLinkByCode } from "../models/link.model"

export const openShortLink = async (req: Request, res: Response) => {
    const code = String(req.params.code || "")

    if (!code || code.includes(".")) {
        return res.status(404).send("Not found")
    }

    let link

    try {
        link = await findLinkByCode(code)
    } catch {
        return res.status(500).send("Error connecting to db")
    }

    if (!link) {
        return res.status(404).send("No short link with that code")
    }

    return res.redirect(link.url)
}
