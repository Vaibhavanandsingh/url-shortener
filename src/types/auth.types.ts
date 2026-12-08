export interface User {
    id: number
    username: string
    password: string
}

export interface AuthTokenPayload {
    username: string
    userId: number
}
