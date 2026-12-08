import type { Request, Response } from "express"
import { createLinkSchema } from "../schemas/link.schema"
import { createLinkInDb, deleteLinkForUser, findLinkByCode, findLinkForUser, findLinksForUser } from "../models/link.model"
import { clicksForLink } from "../models/click.model"
import { isReservedCode, makeShortCode } from "../utilities/shortCode"

const readUserId = (req: Request, res: Response) => {
    if (!req.userId) {
        res.status(401).json({ success: false, message: "The user is not logged in" })
        return null
    }
    return req.userId
}

const shapeLink = (link: { id: number, code: string, url: string, title: string | null, createdAt: Date, clicks: { total: number, lastClickedAt: Date | null } }) => {
    return {
        id: link.id,
        code: link.code,
        url: link.url,
        title: link.title,
        createdAt: link.createdAt,
        clicks: link.clicks.total,
        lastClickedAt: link.clicks.lastClickedAt,
    }
}

export const createLink = async (req: Request, res: Response) => {
    const userId = readUserId(req, res)
    if (!userId) return

    const result = createLinkSchema.safeParse(req.body)

    if (!result.success) {
        return res.status(400).json({ success: false, message: "Invalid link details" })
    }

    const { url, title, code } = result.data
    const cleanTitle = title && title.length > 0 ? title : null

    if (code && isReservedCode(code)) {
        return res.status(400).json({ success: false, message: "That short code is reserved" })
    }

    let shortCode = code || ""

    if (!code) {
        let freeCode = ""

        for (let attempt = 0; attempt < 5; attempt++) {
            const candidate = makeShortCode()

            let existing
            try {
                existing = await findLinkByCode(candidate)
            } catch {
                return res.status(500).json({ success: false, message: "Error connecting to db" })
            }

            if (!existing) {
                freeCode = candidate
                break
            }
        }

        if (!freeCode) {
            return res.status(500).json({ success: false, message: "Could not generate a short code" })
        }

        shortCode = freeCode
    } else {
        let existing

        try {
            existing = await findLinkByCode(code)
        } catch {
            return res.status(500).json({ success: false, message: "Error connecting to db" })
        }

        if (existing) {
            return res.status(400).json({ success: false, message: "That short code is already taken" })
        }
    }

    let link

    try {
        link = await createLinkInDb(userId, shortCode, url, cleanTitle)
    } catch {
        return res.status(500).json({ success: false, message: "Error connecting to db" })
    }

    return res.status(200).json({
        success: true,
        link: {
            id: link.id,
            code: link.code,
            url: link.url,
            title: link.title,
            createdAt: link.createdAt,
            clicks: 0,
            lastClickedAt: null,
        },
    })
}

export const listLinks = async (req: Request, res: Response) => {
    const userId = readUserId(req, res)
    if (!userId) return

    let links

    try {
        links = await findLinksForUser(userId)
    } catch {
        return res.status(500).json({ success: false, message: "Error connecting to db" })
    }

    return res.status(200).json({
        success: true,
        links: links.map(shapeLink),
    })
}

export const getLink = async (req: Request, res: Response) => {
    const userId = readUserId(req, res)
    if (!userId) return

    const id = Number(req.params.id)

    if (!Number.isInteger(id)) {
        return res.status(400).json({ success: false, message: "Invalid link id" })
    }

    let link

    try {
        link = await findLinkForUser(id, userId)
    } catch {
        return res.status(500).json({ success: false, message: "Error connecting to db" })
    }

    if (!link) {
        return res.status(404).json({ success: false, message: "Link not found" })
    }

    let clicks

    try {
        clicks = await clicksForLink(link.id)
    } catch {
        return res.status(500).json({ success: false, message: "Error connecting to db" })
    }

    return res.status(200).json({
        success: true,
        link: shapeLink(link),
        clicks,
    })
}

export const deleteLink = async (req: Request, res: Response) => {
    const userId = readUserId(req, res)
    if (!userId) return

    const id = Number(req.params.id)

    if (!Number.isInteger(id)) {
        return res.status(400).json({ success: false, message: "Invalid link id" })
    }

    let link

    try {
        link = await deleteLinkForUser(id, userId)
    } catch {
        return res.status(500).json({ success: false, message: "Error connecting to db" })
    }

    if (!link) {
        return res.status(404).json({ success: false, message: "Link not found" })
    }

    return res.status(200).json({ success: true, message: "Link deleted" })
}
