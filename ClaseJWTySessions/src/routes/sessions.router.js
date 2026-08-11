import { Router } from "express";
import { register, login, logout, getCurrentUser, refreshToken, loginSession,logoutSession, currentSession } from "../controllers/sessions.controller.js";
import { authMiddleware } from "../middlewares/user.mid.js";
const router = Router();

router.post("/register", register);
router.post("/login", login)
router.post("/logout", logout)
router.get("/current", authMiddleware, getCurrentUser)
router.post("/refresh", refreshToken)
router.post("/session/login", loginSession)
router.post("/session/logout", logoutSession)
router.get("/session/current", currentSession)

const DEMO_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
  "eyJzdWIiOiI2NWYwYTliMmMxZGUxMjM0NTY3ODlhYmMiLCJyb2xlIjoidXNlciIsImlhdCI6MTcyMDAwMDAwMCwiZXhwIjoxNzIwMDAwOTAwLCJqdGkiOiI0Y2Y5LWEyZjctYmQ0ZCJ9." +
  "Q3Fha1NpZ25hdHVyYUVqZW1wbG9QYXJhTGEgQ2xhc2Uu";

router.get("/demo/cookie", (req, res) => {
  const httpOnly = req.query.httpOnly !== "0";
  res.cookie("access_token", DEMO_JWT, {
    httpOnly,
    sameSite: "lax",
    maxAge: 15 * 60 * 1000,
  });
  res.json({ status: "success", httpOnly });
});

export default router;