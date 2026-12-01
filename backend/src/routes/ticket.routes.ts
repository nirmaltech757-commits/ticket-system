import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import { validate } from "../middleware/validate.middleware";
import {
  createTicketSchema,
  updateTicketSchema,
  statusSchema,
  assignSchema,
  commentSchema,
  idSchema,
} from "../validators/ticket.validator";
import {
  createTicket,
  listTickets,
  getTicket,
  updateTicket,
  updateStatus,
  assignTicket,
  addComment,
  deleteTicket,
} from "../controllers/ticket.controller";
const router = Router();
router.use(authenticate);
router.post("/", validate(createTicketSchema), createTicket);
router.get("/", listTickets);
router.get("/:id", validate(idSchema), getTicket);
router.put("/:id", validate(updateTicketSchema), updateTicket);
router.patch(
  "/:id/status",
  requireRole(["AGENT", "ADMIN"]),
  validate(statusSchema),
  updateStatus,
);
router.patch(
  "/:id/assign",
  requireRole(["AGENT", "ADMIN"]),
  validate(assignSchema),
  assignTicket,
);
router.post("/:id/comments", validate(commentSchema), addComment);
router.delete("/:id", validate(idSchema), deleteTicket);
export default router;
