import { useEffect } from "react";
import { io, Socket } from "socket.io-client";
import { useAppDispatch } from "../../store/hooks";
import { useAuth } from "../../hooks/useAuth";
import { ticketStatusUpdated } from "../../store/slices/ticketsSlice";
import type { Ticket } from "../../types/ticket.types";

export function RealtimeProvider() {
  const dispatch = useAppDispatch();
  const { user } = useAuth();

  useEffect(() => {
    const token = localStorage.getItem("ticket_token");
    if (!token) return;

    const baseUrl =
      import.meta.env.VITE_API_URL?.replace(/\/api$/, "") ||
      "http://localhost:5000";
    const socket: Socket = io(baseUrl, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("ticket:status-updated", (ticket: Ticket) => {
      dispatch(ticketStatusUpdated(ticket));
    });

    return () => {
      socket.disconnect();
    };
  }, [dispatch, user]);

  return null;
}
