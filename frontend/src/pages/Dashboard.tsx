import { useEffect, useState } from "react";
import { ticketApi } from "../api/ticket.api";
import type { Ticket } from "../types/ticket.types";
import { Skeleton } from "@mui/material";
const cards = [
  ["Total Tickets", "total", "#2563eb"],
  ["Open", "OPEN", "#2563eb"],
  ["In Progress", "IN_PROGRESS", "#7c3aed"],
  ["Resolved", "RESOLVED", "#16a34a"],
  ["Closed", "CLOSED", "#64748b"],
];
export function Dashboard() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    ticketApi
      .list({ limit: 100 })
      .then((r) => setTickets(r.data.data))
      .finally(() => setLoading(false));
  }, []);
  const count = (key: string) =>
    key === "total"
      ? tickets.length
      : tickets.filter((t) => t.status === key).length;
  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          A quick overview of support activity
        </p>
      </div>
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map((c) => (
            <Skeleton key={c[0]} variant="rounded" height={128} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map(([label, key, color]) => {
            const value = count(String(key));
            return (
              <div
                key={label}
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-500">
                    {label}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: color }}
                  />
                </div>
                <strong className="text-3xl text-slate-900">{value}</strong>
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="font-bold text-slate-900">Recent tickets</h2>
        {loading ? (
          <Skeleton height={180} />
        ) : tickets.length ? (
          <div className="mt-4 divide-y">
            {tickets.slice(0, 5).map((t) => (
              <div
                key={t._id}
                className="flex items-center justify-between py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {t.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    #{t._id.slice(-6).toUpperCase()}
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold">
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-8 text-center text-sm text-slate-500">
            No tickets yet
          </p>
        )}
      </div>
    </div>
  );
}
