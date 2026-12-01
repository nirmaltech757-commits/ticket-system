import request from "supertest";
import { describe, it, expect } from "vitest";
import { app } from "./app";

describe("API health", () => {
  it("returns health status", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
  it("returns 404 for unknown routes", async () => {
    const response = await request(app).get("/api/missing");
    expect(response.status).toBe(404);
  });
});
