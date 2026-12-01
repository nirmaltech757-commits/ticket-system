import { Types } from "mongoose";
import Ticket from "../models/Ticket";
import User from "../models/User";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";
import { emitTicketStatusUpdated } from "../realtime/socket";
const populateTicket = (q: any) =>
  q
    .populate("createdBy", "name email role")
    .populate("assignedTo", "name email role")
    .populate("comments.author", "name email role");
const canView = (ticket: any, user: any) =>
  user.role === "EMPLOYEE"
    ? ticket.createdBy._id?.toString() === user._id
    : true;
export const createTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.create({ ...req.body, createdBy: req.user?._id });
  const populated = await populateTicket(Ticket.findById(ticket._id));
  res.status(201).json({ success: true, data: populated });
});
export const listTickets = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const filter: any = {};
  if (req.user?.role === "EMPLOYEE") filter.createdBy = req.user._id;
  if (req.query.search)
    filter.title = {
      $regex: String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };
  if (
    ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].includes(
      String(req.query.status),
    )
  )
    filter.status = req.query.status;
  if (["LOW", "MEDIUM", "HIGH"].includes(String(req.query.priority)))
    filter.priority = req.query.priority;
  const sortField = [
    "title",
    "priority",
    "status",
    "createdAt",
    "updatedAt",
  ].includes(String(req.query.sortBy))
    ? String(req.query.sortBy)
    : "createdAt";
  const sort: any = { [sortField]: req.query.order === "asc" ? 1 : -1 };
  const [tickets, total] = await Promise.all([
    populateTicket(
      Ticket.find(filter)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit),
    ),
    Ticket.countDocuments(filter),
  ]);
  res.json({
    success: true,
    data: tickets,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
});
export const getTicket = asyncHandler(async (req, res) => {
  const ticket = await populateTicket(Ticket.findById(req.params.id));
  if (!ticket) throw new ApiError(404, "Ticket not found");
  if (!canView(ticket, req.user))
    throw new ApiError(403, "You cannot access this ticket");
  res.json({ success: true, data: ticket });
});
export const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) throw new ApiError(404, "Ticket not found");
  if (
    req.user?.role === "EMPLOYEE" &&
    ticket.createdBy.toString() !== req.user._id
  )
    throw new ApiError(403, "You can only update your own tickets");
  for (const key of ["title", "description", "priority"])
    if (req.body[key] !== undefined) (ticket as any)[key] = req.body[key];
  await ticket.save();
  const populated = await populateTicket(Ticket.findById(ticket._id));
  res.json({ success: true, data: populated });
});
export const updateStatus = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true },
  );
  if (!ticket) throw new ApiError(404, "Ticket not found");
  const populated = await populateTicket(Ticket.findById(ticket._id));
  emitTicketStatusUpdated(populated);
  res.json({ success: true, data: populated });
});
export const assignTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) throw new ApiError(404, "Ticket not found");
  if (req.body.assignedTo) {
    const agent = await User.findOne({
      _id: req.body.assignedTo,
      role: "AGENT",
      isActive: true,
    });
    if (!agent)
      throw new ApiError(400, "Assigned user must be an active agent");
    ticket.assignedTo = agent._id;
  } else ticket.assignedTo = null;
  await ticket.save();
  res.json({
    success: true,
    data: await populateTicket(Ticket.findById(ticket._id)),
  });
});
export const addComment = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) throw new ApiError(404, "Ticket not found");
  if (
    req.user?.role === "EMPLOYEE" &&
    ticket.createdBy.toString() !== req.user._id
  )
    throw new ApiError(403, "You cannot comment on this ticket");
  ticket.comments.push({
    _id: new Types.ObjectId(),
    text: req.body.text,
    author: new Types.ObjectId(req.user?._id),
    createdAt: new Date(),
  });
  await ticket.save();
  res.status(201).json({
    success: true,
    data: await populateTicket(Ticket.findById(ticket._id)),
  });
});
export const deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) throw new ApiError(404, "Ticket not found");
  if (req.user?.role === "ADMIN") {
    await ticket.deleteOne();
    res.json({ success: true, message: "Ticket deleted" });
    return;
  }
  if (
    req.user?.role !== "EMPLOYEE" ||
    ticket.createdBy.toString() !== req.user._id
  )
    throw new ApiError(403, "You cannot delete this ticket");
  if (ticket.status !== "OPEN")
    throw new ApiError(400, "Only open tickets can be deleted");
  await ticket.deleteOne();
  res.json({ success: true, message: "Ticket deleted" });
});
