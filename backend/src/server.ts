import "dotenv/config";
import mongoose from "mongoose";
import { app } from "./app";
import { connectDatabase } from "./config/database";
const port = Number(process.env.PORT) || 5000;
async function start() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
  await connectDatabase(process.env.MONGODB_URI);
  const server = app.listen(port, () =>
    console.log(`API running on http://localhost:${port}`),
  );
  const shutdown = async (signal: string) => {
    console.log(`${signal} received`);
    server.close(async () => {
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
