import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Button,
  Chip,
  MenuItem,
  Pagination,
  Select,
  TextField,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import { useDebounce } from "../hooks/useDebounce";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchTickets } from "../store/slices/ticketsSlice";

const statuses = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"];
const priorities = ["LOW", "MEDIUM", "HIGH"];

export function Tickets() {
  const dispatch = useAppDispatch();
  const { items, totalPages, loading } = useAppSelector(
    (state) => state.tickets,
  );
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    void dispatch(
      fetchTickets({ search: debounced, status, priority, page, limit: 10 }),
    );
  }, [debounced, status, priority, page, dispatch]);

  useEffect(() => setPage(1), [debounced, status, priority]);

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setPriority("");
  };

  return (
    <div>
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tickets</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track and manage support requests
          </p>
        </div>
        <Button
          component={Link}
          to="/tickets/new"
          variant="contained"
          startIcon={<AddIcon />}
          className="hidden sm:flex"
        >
          New ticket
        </Button>
      </div>

      <div className="mb-4 flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-white p-3">
        <TextField
          size="small"
          placeholder="Search tickets"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          InputProps={{
            startAdornment: (
              <SearchIcon sx={{ mr: 1, color: "text.disabled" }} />
            ),
          }}
        />
        <Select
          size="small"
          displayEmpty
          value={status}
          onChange={(event) => setStatus(String(event.target.value))}
        >
          <MenuItem value="">All statuses</MenuItem>
          {statuses.map((value) => (
            <MenuItem value={value} key={value}>
              {value.replace("_", " ")}
            </MenuItem>
          ))}
        </Select>
        <Select
          size="small"
          displayEmpty
          value={priority}
          onChange={(event) => setPriority(String(event.target.value))}
        >
          <MenuItem value="">All priorities</MenuItem>
          {priorities.map((value) => (
            <MenuItem value={value} key={value}>
              {value}
            </MenuItem>
          ))}
        </Select>
        {(status || priority || search) && (
          <Button onClick={clearFilters}>Clear</Button>
        )}
      </div>

      <div className="hidden overflow-hidden rounded-lg border border-slate-200 bg-white md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Ticket</th>
                <th className="px-5 py-3">Created by</th>
                <th className="px-5 py-3">Assigned</th>
                <th className="px-5 py-3">Priority</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    Loading tickets...
                  </td>
                </tr>
              ) : items.length ? (
                items.map((ticket) => (
                  <tr
                    key={ticket._id}
                    className="border-b last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <Link
                        to={`/tickets/${ticket._id}`}
                        className="font-semibold text-slate-800 hover:text-blue-600"
                      >
                        {ticket.title}
                      </Link>
                      <p className="text-xs text-slate-400">
                        #{ticket._id.slice(-6).toUpperCase()}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {ticket.createdBy?.name}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {ticket.assignedTo?.name || "Unassigned"}
                    </td>
                    <td className="px-5 py-4">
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
                    </td>
                    <td className="px-5 py-4">
                      <Chip
                        size="small"
                        color={
                          ticket.status === "OPEN"
                            ? "primary"
                            : ticket.status === "IN_PROGRESS"
                              ? "secondary"
                              : ticket.status === "RESOLVED"
                                ? "success"
                                : "default"
                        }
                        label={ticket.status.replace("_", " ")}
                      />
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <p className="font-semibold text-slate-700">
                      No tickets found
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Try clearing filters or create a new ticket
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3 md:hidden">
        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-500">
            Loading tickets...
          </div>
        ) : items.length ? (
          items.map((ticket) => (
            <Link
              key={ticket._id}
              to={`/tickets/${ticket._id}`}
              className="block rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {ticket.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    #{ticket._id.slice(-6).toUpperCase()}
                  </p>
                </div>
                <Chip size="small" label={ticket.status.replace("_", " ")} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Chip size="small" label={ticket.priority} />
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                  {ticket.assignedTo?.name || "Unassigned"}
                </span>
              </div>
            </Link>
          ))
        ) : (
          <div className="rounded-lg border border-slate-200 bg-white px-4 py-12 text-center">
            <p className="font-semibold text-slate-700">No tickets found</p>
          </div>
        )}
      </div>

      <div className="mt-5 flex justify-end">
        <Pagination
          page={page}
          count={totalPages}
          onChange={(_event, value) => setPage(value)}
          color="primary"
        />
      </div>
    </div>
  );
}
