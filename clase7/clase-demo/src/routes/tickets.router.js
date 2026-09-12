import { Router } from "express";

import { authenticateJWT } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/authorization.middleware.js";

import {
  enroll,
  getMyTickets,
  getTicketsByEvent,
  cancelTicket
} from "../controllers/ticket.controller.js";

const router = Router();

router.post("/events/:eid/tickets", authenticateJWT, enroll);

router.get("/tickets/my-tickets", authenticateJWT, getMyTickets);

router.get(
  "/events/:eid/tickets",
  authenticateJWT,
  authorizeRoles("organizer", "admin"),
  getTicketsByEvent
);

router.patch("/tickets/:tid/cancel", authenticateJWT, cancelTicket);

export default router;
