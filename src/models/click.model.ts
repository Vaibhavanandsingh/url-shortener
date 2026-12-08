import { db } from "../prisma/db"

const cut = (value: string | null) => {
    if (!value) return null
    return value.slice(0, 500)
}

export const saveClick = async (linkId: number, referrer: string | null, userAgent: string | null, ip: string | null) => {
    return await db.orm.public.Click.create({
        linkId,
        referrer: cut(referrer),
        userAgent: cut(userAgent),
        ip: cut(ip),
    })
}

export const clicksForLink = async (linkId: number) => {
    return await db.orm.public.Click
        .where({ linkId })
        .orderBy((click) => click.clickedAt.desc())
        .select("id", "referrer", "userAgent", "ip", "clickedAt")
        .all()
}
