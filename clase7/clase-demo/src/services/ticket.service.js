import mongoose from "mongoose";

import { TicketRepository } from "../repositories/ticket.repository.js";
import { EventRepository } from "../repositories/event.repository.js";
import { generateTicketCode } from "../utils/ticketCode.js";

const businessError = (message, status = 400) =>
  Object.assign(new Error(message), { status });

export class TicketService {
  constructor() {
    this.ticketRepository = new TicketRepository();
    this.eventRepository = new EventRepository();
  }

  validateObjectId(id) {
    if (!mongoose.isValidObjectId(id)) {
      throw businessError("ID inválido", 400);
    }
  }

  validateQuantity(quantity) {
    const value = Number(quantity ?? 1);
    if (!Number.isInteger(value) || value < 1) {
      throw businessError(
        "La cantidad de lugares debe ser un número entero mayor que 0"
      );
    }
    return value;
  }

  async enroll(user, eventId, quantity) {
    this.validateObjectId(eventId);
    const seats = this.validateQuantity(quantity);

    const event = await this.eventRepository.findById(eventId);
    if (!event) throw businessError("Evento no encontrado", 404);

    if (event.status !== "published") {
      throw businessError("El evento no está disponible para inscripciones");
    }

    if (event.date <= new Date()) {
      throw businessError("No es posible inscribirse a un evento finalizado");
    }

    const existingTicket = await this.ticketRepository.findByUserAndEvent(
      user._id,
      event._id,
      "confirmed"
    );
    if (existingTicket) {
      throw businessError(
        "Ya tenés una inscripción activa para este evento",
        409
      );
    }

    const reservedEvent = await this.eventRepository.reserveSeats(
      event._id,
      seats
    );
    if (!reservedEvent) {
      throw businessError("No hay cupos suficientes disponibles");
    }

    try {
      return await this.ticketRepository.create({
        user: user._id,
        event: event._id,
        quantity: seats,
        status: "confirmed",
        reservationCode: generateTicketCode()
      });
    } catch (error) {
      await this.eventRepository.releaseSeats(event._id, seats);
      throw error;
    }
  }

  async getUserTickets(userId) {
    this.validateObjectId(userId);
    return this.ticketRepository.findByUser(userId);
  }

  async getEventTickets(eventId, user) {
    this.validateObjectId(eventId);

    const event = await this.eventRepository.findById(eventId);
    if (!event) throw businessError("Evento no encontrado", 404);

    const isAdmin = user.role === "admin";
    const organizerId = event.organizer?._id
      ? event.organizer._id.toString()
      : event.organizer.toString();
    const isOwner = organizerId === user._id.toString();

    if (!isAdmin && !isOwner) {
      throw businessError(
        "No tenés permisos para ver las inscripciones de este evento",
        403
      );
    }

    return this.ticketRepository.findByEvent(eventId);
  }

  async cancel(user, ticketId) {
    this.validateObjectId(ticketId);

    const ticket = await this.ticketRepository.findById(ticketId);
    if (!ticket) throw businessError("Ticket no encontrado", 404);

    const isAdmin = user.role === "admin";
    const ticketUserId = ticket.user?._id
      ? ticket.user._id.toString()
      : ticket.user.toString();
    const isOwner = ticketUserId === user._id.toString();

    if (!isAdmin && !isOwner) {
      throw businessError("No tenés permisos para cancelar este ticket", 403);
    }

    if (ticket.status === "cancelled") {
      throw businessError("Este ticket ya fue cancelado", 409);
    }

    if (ticket.event?.date && ticket.event.date <= new Date()) {
      throw businessError(
        "No se puede cancelar una inscripción de un evento finalizado"
      );
    }

    ticket.status = "cancelled";
    ticket.cancelledAt = new Date();
    const cancelled = await this.ticketRepository.save(ticket);

    const eventId = ticket.event?._id || ticket.event;
    await this.eventRepository.releaseSeats(eventId, ticket.quantity);

    return cancelled;
  }
}
