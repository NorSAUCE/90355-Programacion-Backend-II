import { Router } from "express";

import passport from "../config/passport.config.js";
import { authenticationMiddleware } from "../middleware/autheticationMiddleware.js";
import {
  register,
  login,
  current,
  logout
} from "../controllers/sessions.controller.js";
import {
  githubCallback
} from "../controllers/sessions.controller.js";

const router = Router();


// ======================================================
// REGISTER
// ======================================================

router.post(
  "/register",

  passport.authenticate(
    "register",
    {
      session: false
    }
  ),

  register
);


// ======================================================
// LOGIN
// ======================================================

router.post(
  "/login",

  passport.authenticate(
    "login",
    {
      session: false
    }
  ),

  login
);

router.get(
  "/github",
  passport.authenticate(
    "github",
    {
      scope: ["user:email"]
    }
  )
);
router.get(
  "/github/callback",

  passport.authenticate(
    "github",
    {
      session: false
    }
  ),

  githubCallback
);

// ======================================================
// CURRENT
// ======================================================

router.get(
  "/current", authenticationMiddleware,
  current
);


// ======================================================
// LOGOUT
// ======================================================

router.post(
  "/logout",

  logout
);




export default router;