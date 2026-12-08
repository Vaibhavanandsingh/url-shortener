import { db } from "../prisma/db"

export const findLinkByCode = async (code: string) => {
    return await db.orm.public.Link.where({ code }).first()
}

export const createLinkInDb = async (userId: number, code: string, url: string, title: string | null) => {
    return await db.orm.public.Link.create({
        userId,
        code,
        url,
        title,
    })
}

export const findLinksForUser = async (userId: number) => {
    return await db.orm.public.Link
        .where({ userId })
        .include("clicks", (clicks) => clicks.combine({
            total: clicks.count(),
            lastClickedAt: clicks.max("clickedAt"),
        }))
        .orderBy((link) => link.createdAt.desc())
        .all()
}

export const findLinkForUser = async (id: number, userId: number) => {
    return await db.orm.public.Link
        .where({ id, userId })
        .include("clicks", (clicks) => clicks.combine({
            total: clicks.count(),
            lastClickedAt: clicks.max("clickedAt"),
        }))
        .first()
}

export const deleteLinkForUser = async (id: number, userId: number) => {
    return await db.orm.public.Link.where({ id, userId }).delete()
}
