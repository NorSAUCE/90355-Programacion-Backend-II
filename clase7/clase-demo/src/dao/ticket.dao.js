import Ticket from "../models/ticket.model.js";

export class TicketDAO {
  async create(data) {
    return Ticket.create(data);
  }

  async findByUserAndEvent(userId, eventId, status) {
    return Ticket.findOne({ user: userId, event: eventId, status });
  }

  async findById(id) {
    return Ticket.findById(id).populate("event");
  }

  async findByUser(userId) {
    return Ticket.find({ user: userId })
      .populate("event", "title date location")
      .sort({ createdAt: -1 });
  }

  async findByEvent(eventId) {
    return Ticket.find({ event: eventId })
      .populate("user", "first_name last_name email")
      .sort({ createdAt: -1 });
  }

  async save(ticket) {
    return ticket.save();
  }
}
