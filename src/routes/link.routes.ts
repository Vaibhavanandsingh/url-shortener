import { Router } from "express"
import { createLink, deleteLink, getLink, listLinks } from "../controllers/link.controller"

const router = Router()

router.post("/", createLink)
router.get("/", listLinks)
router.get("/:id", getLink)
router.delete("/:id", deleteLink)

export default router
