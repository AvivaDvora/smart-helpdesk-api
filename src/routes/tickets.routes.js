import { Router } from "express";
import { validate } from "../middlewares/validate.js";
import {
  createTicketSchema,
  ticketParamSchema,
  updateTicketStatusSchema
} from "../schemas/tickets.schema.js";
import {
  getTickets,
  createTicket,
  updateTicketStatus
} from "../controllers/tickets.controller.js";

const router = Router();

router.get("/", getTickets);
router.post("/", validate(createTicketSchema), createTicket);
router.patch(
  "/:id/status",
  validate(ticketParamSchema, "params"),
  validate(updateTicketStatusSchema),
  updateTicketStatus
);

export default router;
