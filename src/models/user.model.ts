import { db } from "../prisma/db"

export const findUserUsingUsername = async (username: string) => {
    return await db.orm.public.User.where({ username }).first()
}

export const createUserInDb = async (username: string, password: string) => {
    return await db.orm.public.User.create({ username, password })
}
