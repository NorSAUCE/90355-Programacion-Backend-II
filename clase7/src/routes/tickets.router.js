import { Router } from "express"

import { authenticateJWT } from "../middlewares/auth.middleware.js"
import { authorizeRoles } from "../middlewares/authorization.middleware.js";
import {
    enroll,
    getTicketsFromUser,
    getTicketsByEvent,
    cancelTicket
} from "../controllers/ticket.controller.js"

const router = Router();

router.post("/event/:eid/tickets", authenticateJWT, enroll)

router.get("/my-tickets", authenticateJWT, getTicketsFromUser)

router.get("/event/:eid/tickets", authenticateJWT,authorizeRoles("organizer", "admin"), getTicketsByEvent)

router.patch("/:tid/cancel",authenticateJWT, cancelTicket)

export default router