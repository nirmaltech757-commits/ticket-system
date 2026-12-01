import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Avatar, Button, Chip, MenuItem, TextField } from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { useNotify } from "../hooks/useNotify";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  addTicketComment,
  assignTicket,
  deleteTicket,
  fetchTicket,
  updateTicketStatus,
} from "../store/slices/ticketsSlice";
import { fetchUsers } from "../store/slices/usersSlice";
import { useAuth } from "../hooks/useAuth";
export function TicketDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const notify = useNotify();
  const dispatch = useAppDispatch();
  const { current: ticket, loading } = useAppSelector((state) => state.tickets);
  const agents = useAppSelector((state) =>
    state.users.items.filter((user) => user.role === "AGENT"),
  );
  const [comment, setComment] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [pendingStatus, setPendingStatus] = useState("");
  const load = () =>
    dispatch(fetchTicket(id!))
      .unwrap()
      .then((loadedTicket) => setPendingStatus(loadedTicket.status));
  useEffect(() => {
    load();
    if (user?.role !== "EMPLOYEE")
      void dispatch(fetchUsers({ role: "AGENT", limit: 100 }));
  }, [id, user?.role, dispatch]);
  const remove = async () => {
    if (!confirm("Delete this ticket?")) return;
    try {
      await dispatch(deleteTicket(id!)).unwrap();
      notify.success("Ticket deleted");
      navigate("/tickets");
    } catch (e: any) {
      notify.error(e.response?.data?.message || "Could not delete ticket");
    }
  };
  const addComment = async () => {
    if (!comment.trim()) return;
    try {
      await dispatch(
        addTicketComment({ id: id!, text: comment.trim() }),
      ).unwrap();
      setComment("");
      notify.success("Comment added");
    } catch (e: any) {
      notify.error(e.response?.data?.message || "Could not add comment");
    }
  };
  const changeStatus = async (status: string) => {
    setStatusUpdating(true);
    try {
      const updated = await dispatch(
        updateTicketStatus({ id: id!, status }),
      ).unwrap();
      setPendingStatus(updated.status);
      notify.success("Status updated");
    } catch (e: any) {
      notify.error(e.response?.data?.message || "Could not update status");
    } finally {
      setStatusUpdating(false);
    }
  };
  const assign = async (value: string) => {
    try {
      await dispatch(
        assignTicket({ id: id!, assignedTo: value || null }),
      ).unwrap();
      notify.success(value ? "Ticket assigned" : "Ticket unassigned");
    } catch (e: any) {
      notify.error(e.response?.data?.message || "Could not assign ticket");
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
  const owned =
    user?.id === ticket.createdBy._id || user?._id === ticket.createdBy._id;
  const canDelete =
    user?.role === "ADMIN" ||
    (owned && user?.role === "EMPLOYEE" && ticket.status === "OPEN");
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
        {canDelete && (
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
                value={pendingStatus}
                onChange={(e) => setPendingStatus(e.target.value)}
                disabled={statusUpdating}
                sx={{ mb: 2 }}
              >
                {["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((v) => (
                  <MenuItem key={v} value={v}>
                    {v.replace("_", " ")}
                  </MenuItem>
                ))}
              </TextField>
              <Button
                variant="contained"
                fullWidth
                onClick={() => changeStatus(pendingStatus)}
                disabled={
                  statusUpdating ||
                  !pendingStatus ||
                  pendingStatus === ticket.status
                }
                sx={{ mb: 2 }}
              >
                {statusUpdating ? "Updating..." : "Update status"}
              </Button>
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
