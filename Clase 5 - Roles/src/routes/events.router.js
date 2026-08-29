import { Router } from "express";
import { authorizeRoles } from "../middleware/authorizeRole.js";
import { authorizeEventOwnerOrAdmin } from "../middleware/authorizeEventOwnerOrAdmin.js"
import { authenticationMiddleware } from "../middleware/autheticationMiddleware.js";
import {
  createEventController,
  getEventsController,
  getEventByIdController,
  updateEventController
} from "../controllers/event.controller.js";

const router = Router();

// ======================================================
// CRUD DE EVENTOS (SIN AUTORIZACIÓN — punto de partida, Fase 0)
// Las rutas todavía no requieren autenticación ni roles.
// Durante la clase se securizan (Fases 3 a 5).
// ======================================================

// Crear un evento
router.post("/", authenticationMiddleware, authorizeRoles(["organizer", "admin"]), createEventController);

// Listar eventos
router.get("/", getEventsController);

// Ver detalle de un evento
router.get("/:eventId", authenticationMiddleware, getEventByIdController);

// Editar un evento
router.put("/:eventId", authenticationMiddleware, authorizeRoles(["organizer", "admin"]), authorizeEventOwnerOrAdmin, updateEventController);

export default router;
