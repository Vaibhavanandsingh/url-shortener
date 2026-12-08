import express from "express"
import authRoutes from "./routes/auth.routes"
import linkRoutes from "./routes/link.routes"
import statsRoutes from "./routes/stats.routes"
import redirectRoutes from "./routes/redirect.routes"
import { authMiddleware } from "./middlewares/auth.middleware"

const app = express()

app.use(express.json())
app.use(express.static("public"))

app.get("/health", (_req, res) => {
    res.json({ success: true, message: "ok" })
})

app.use(authRoutes)
app.use("/links", authMiddleware, linkRoutes)
app.use("/stats", authMiddleware, statsRoutes)
app.use(redirectRoutes)

export default app
