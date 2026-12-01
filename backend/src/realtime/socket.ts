import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User";

let realtimeServer: Server | null = null;

export async function initializeRealtime(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, "");
      if (!token) return next(new Error("Authentication required"));

      const payload = jwt.verify(token, process.env.JWT_SECRET as string) as {
        id: string;
      };
      const user = await User.findById(payload.id).select("role isActive");
      if (!user || !user.isActive)
        return next(new Error("Authentication required"));

      socket.data.user = { id: user.id, role: user.role };
      next();
    } catch {
      next(new Error("Authentication required"));
    }
  });

  io.on("connection", (socket: Socket) => {
    socket.join("tickets");
  });

  realtimeServer = io;
  return io;
}

export function emitTicketStatusUpdated(ticket: unknown) {
  realtimeServer?.to("tickets").emit("ticket:status-updated", ticket);
}

export function closeRealtime() {
  realtimeServer?.close();
  realtimeServer = null;
}
