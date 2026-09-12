import { TicketService } from "../services/ticket.service.js";

const ticketService = new TicketService();

export const enroll = async (req, res, next) => {
  try {
    const { eid } = req.params;
    const { quantity } = req.body;

    const ticket = await ticketService.enroll(req.user, eid, quantity);

    res.status(201).json({
      status: "success",
      message: "Inscripción realizada con éxito",
      data: {
        id: ticket._id,
        event: ticket.event,
        quantity: ticket.quantity,
        status: ticket.status,
        reservationCode: ticket.reservationCode
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMyTickets = async (req, res, next) => {
  try {
    const tickets = await ticketService.getUserTickets(req.user._id);

    res.json({
      status: "success",
      data: { tickets }
    });
  } catch (error) {
    next(error);
  }
};

export const getTicketsByEvent = async (req, res, next) => {
  try {
    const { eid } = req.params;
    const tickets = await ticketService.getEventTickets(eid, req.user);

    res.json({
      status: "success",
      data: { tickets }
    });
  } catch (error) {
    next(error);
  }
};

export const cancelTicket = async (req, res, next) => {
  try {
    const { tid } = req.params;
    const ticket = await ticketService.cancel(req.user, tid);

    res.json({
      status: "success",
      message: "Inscripción cancelada con éxito",
      data: ticket
    });
  } catch (error) {
    next(error);
  }
};
