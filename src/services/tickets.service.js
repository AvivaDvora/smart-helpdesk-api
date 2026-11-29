import * as ticketsRepository from "../repositories/tickets.repository.js";
import { categoryExists } from "./categories.service.js";
import { AppError } from "../utils/AppError.js";

export function listTickets() {
  return ticketsRepository.findAllTickets();
}

export function createTicket(data) {
  if (!categoryExists(data.categoryId)) {
    throw new AppError("Category not found", 404);
  }

  return ticketsRepository.insertTicket(data);
}

export function updateTicketStatus(id, status) {
  const ticket = ticketsRepository.findTicketById(id);

  if (!ticket) {
    throw new AppError("Ticket not found", 404);
  }

  ticket.status = status;
  return ticketsRepository.saveTicket(ticket);
}
