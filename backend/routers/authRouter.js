import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { authenticationState, login, logout } from "../controllers/authControllers.js";

const router = express.Router()

router.post("/login", login)
router.get("/logout", isAuthenticated, logout)
router.get("/authenticationstate", isAuthenticated, authenticationState)

export default router