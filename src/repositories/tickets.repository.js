let tickets = [];
let nextTicketId = 1;

export function findAllTickets() {
  return tickets;
}

export function findTicketById(id) {
  return tickets.find((ticket) => ticket.id === id);
}

export function insertTicket(data) {
  const ticket = {
    id: nextTicketId++,
    title: data.title,
    description: data.description,
    categoryId: data.categoryId,
    priority: data.priority,
    reporterEmail: data.reporterEmail,
    status: "open"
  };

  tickets.push(ticket);
  return ticket;
}

export function saveTicket(ticket) {
  return ticket;
}
