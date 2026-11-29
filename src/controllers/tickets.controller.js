import * as ticketsService from "../services/tickets.service.js";

export function getTickets(req, res) {
  res.status(200).json(ticketsService.listTickets());
}

export function createTicket(req, res) {
  const ticket = ticketsService.createTicket(req.body);
  res.status(201).json(ticket);
}

export function updateTicketStatus(req, res) {
  const ticket = ticketsService.updateTicketStatus(req.params.id, req.body.status);
  res.status(200).json(ticket);
}
