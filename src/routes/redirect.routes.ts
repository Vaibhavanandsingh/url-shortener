import { Router } from "express"
import { openShortLink } from "../controllers/redirect.controller"

const router = Router()

router.get("/:code", openShortLink)

export default router
