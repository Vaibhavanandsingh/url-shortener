import express from "express"
import authRoutes from "./routes/auth.routes"
import linkRoutes from "./routes/link.routes"
import redirectRoutes from "./routes/redirect.routes"
import { authMiddleware } from "./middlewares/auth.middleware"

const app = express()

app.use(express.json())

app.get("/health", (_req, res) => {
    res.json({ success: true, message: "ok" })
})

app.use(authRoutes)
app.use("/links", authMiddleware, linkRoutes)
app.use(redirectRoutes)

export default app
