import "dotenv/config";
import mongoose from "mongoose";
import { createServer } from "http";
import { app } from "./app";
import { connectDatabase } from "./config/database";
import { closeRealtime, initializeRealtime } from "./realtime/socket";
const port = Number(process.env.PORT) || 5000;
async function start() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
  await connectDatabase(process.env.MONGODB_URI);
  const httpServer = createServer(app);
  await initializeRealtime(httpServer);
  const server = httpServer.listen(port, () =>
    console.log(`API running on http://localhost:${port}`),
  );
  const shutdown = async (signal: string) => {
    console.log(`${signal} received`);
    server.close(async () => {
      closeRealtime();
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}
start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
