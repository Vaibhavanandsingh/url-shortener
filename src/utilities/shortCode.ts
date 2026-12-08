const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

const reserved = new Set(["signup", "signin", "links", "stats", "health"])

export const makeShortCode = () => {
    let code = ""
    for (let i = 0; i < 7; i++) {
        const index = Math.floor(Math.random() * alphabet.length)
        code += alphabet[index]
    }
    return code
}

export const isReservedCode = (code: string) => {
    return reserved.has(code.toLowerCase())
}
