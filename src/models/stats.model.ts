import { db } from "../prisma/db"
import { findLinksForUser } from "./link.model"

const dayKey = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return year + "-" + month + "-" + day
}

export const statsForUser = async (userId: number) => {
    const links = await findLinksForUser(userId)

    const totalLinks = links.length
    const totalClicks = links.reduce((sum, link) => sum + link.clicks.total, 0)

    const since = new Date()
    since.setHours(0, 0, 0, 0)
    since.setDate(since.getDate() - 6)

    const ids = links.map((link) => link.id)

    let clicks: { clickedAt: Date }[] = []

    if (ids.length > 0) {
        clicks = await db.orm.public.Click
            .where((click) => click.linkId.in(ids))
            .where((click) => click.clickedAt.gte(since))
            .select("clickedAt")
            .all()
    }

    const counts = new Map<string, number>()

    for (let i = 0; i < 7; i++) {
        const day = new Date(since)
        day.setDate(since.getDate() + i)
        counts.set(dayKey(day), 0)
    }

    for (const click of clicks) {
        const key = dayKey(new Date(click.clickedAt))
        if (counts.has(key)) {
            counts.set(key, (counts.get(key) || 0) + 1)
        }
    }

    const clicksByDay = Array.from(counts.entries()).map(([day, count]) => {
        return { day, clicks: count }
    })

    const clicksToday = clicksByDay[clicksByDay.length - 1]?.clicks ?? 0

    const topLinks = [...links]
        .sort((a, b) => b.clicks.total - a.clicks.total)
        .slice(0, 5)
        .map((link) => {
            return {
                id: link.id,
                code: link.code,
                url: link.url,
                title: link.title,
                clicks: link.clicks.total,
            }
        })

    return {
        totalLinks,
        totalClicks,
        clicksToday,
        clicksByDay,
        topLinks,
    }
}
