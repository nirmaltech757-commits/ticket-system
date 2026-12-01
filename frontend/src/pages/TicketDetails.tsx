import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Avatar, Button, Chip, MenuItem, TextField } from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import toast from "react-hot-toast";
import { ticketApi } from "../api/ticket.api";
import { userApi } from "../api/user.api";
import { useAuth } from "../context/AuthContext";
import type { Ticket } from "../types/ticket.types";
export function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const load = () =>
    ticketApi
      .get(id!)
      .then((r) => setTicket(r.data.data))
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
    if (user?.role !== "EMPLOYEE")
      userApi.agents().then((r) => setAgents(r.data.data));
  }, [id, user?.role]);
  const remove = async () => {
    if (!confirm("Delete this ticket?")) return;
    try {
      await ticketApi.delete(id!);
      toast.success("Ticket deleted");
      navigate("/tickets");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Could not delete ticket");
    }
  };
  const addComment = async () => {
    if (!comment.trim()) return;
    try {
      const r = await ticketApi.comment(id!, comment.trim());
      setTicket(r.data.data);
      setComment("");
      toast.success("Comment added");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Could not add comment");
    }
  };
  const changeStatus = async (status: string) => {
    try {
      const r = await ticketApi.status(id!, status);
      setTicket(r.data.data);
      toast.success("Status updated");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Could not update status");
    }
  };
  const assign = async (value: string) => {
    try {
      const r = await ticketApi.assign(id!, value || null);
      setTicket(r.data.data);
      toast.success(value ? "Ticket assigned" : "Ticket unassigned");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Could not assign ticket");
    }
  };
  if (loading)
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-sm text-slate-500">
        Loading ticket...
      </div>
    );
  if (!ticket)
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8">
        Ticket not found
      </div>
    );
  const owned = user?.id === ticket.createdBy._id;
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold text-slate-400">
            #{ticket._id.slice(-8).toUpperCase()}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">{ticket.title}</h1>
          <div className="mt-3 flex gap-2">
            <Chip
              size="small"
              color={
                ticket.priority === "HIGH"
                  ? "error"
                  : ticket.priority === "MEDIUM"
                    ? "warning"
                    : "success"
              }
              label={ticket.priority}
            />
            <Chip size="small" label={ticket.status.replace("_", " ")} />
          </div>
        </div>
        {owned && ticket.status === "OPEN" && (
          <Button
            color="error"
            startIcon={<DeleteOutlineIcon />}
            onClick={remove}
          >
            Delete
          </Button>
        )}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <section className="space-y-5">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-3 font-bold">Description</h2>
            <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {ticket.description}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-5 font-bold">Comments</h2>
            <div className="space-y-5">
              {ticket.comments?.length ? (
                ticket.comments.map((c) => (
                  <div key={c._id} className="flex gap-3">
                    <Avatar
                      sx={{
                        width: 36,
                        height: 36,
                        bgcolor: "#e2e8f0",
                        color: "#334155",
                      }}
                    >
                      {c.author?.name?.[0]}
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-800">
                        {c.author?.name}
                        <span className="ml-2 text-xs font-normal text-slate-400">
                          {c.author?.role}
                        </span>
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        {c.text}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(c.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No comments yet</p>
              )}
            </div>
            <div className="mt-6 border-t pt-5">
              <TextField
                fullWidth
                multiline
                minRows={3}
                label="Add a comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <div className="mt-3 flex justify-end">
                <Button
                  variant="contained"
                  onClick={addComment}
                  disabled={!comment.trim()}
                >
                  Submit comment
                </Button>
              </div>
            </div>
          </div>
        </section>
        <aside className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-4 font-bold">Details</h2>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-xs text-slate-400">Created by</dt>
                <dd className="mt-1 font-semibold">{ticket.createdBy?.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Assigned to</dt>
                <dd className="mt-1 font-semibold">
                  {ticket.assignedTo?.name || "Unassigned"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Last updated</dt>
                <dd className="mt-1 font-semibold">
                  {new Date(ticket.updatedAt).toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>
          {user?.role !== "EMPLOYEE" && (
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h2 className="mb-4 font-bold">Actions</h2>
              <TextField
                select
                fullWidth
                size="small"
                label="Status"
                value={ticket.status}
                onChange={(e) => changeStatus(e.target.value)}
                sx={{ mb: 2 }}
              >
                {["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((v) => (
                  <MenuItem key={v} value={v}>
                    {v.replace("_", " ")}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                fullWidth
                size="small"
                label="Assign agent"
                value={ticket.assignedTo?._id || ""}
                onChange={(e) => assign(e.target.value)}
              >
                <MenuItem value="">Unassigned</MenuItem>
                {agents.map((a) => (
                  <MenuItem key={a._id} value={a._id}>
                    {a.name}
                  </MenuItem>
                ))}
              </TextField>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
