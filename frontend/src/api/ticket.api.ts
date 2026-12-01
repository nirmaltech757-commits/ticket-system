import { api } from "./axios";
import type { Ticket } from "../types/ticket.types";
export const ticketApi = {
  list: (params: any) => api.get("/tickets", { params }),
  get: (id: string) => api.get(`/tickets/${id}`),
  create: (data: any) => api.post("/tickets", data),
  update: (id: string, data: any) => api.put(`/tickets/${id}`, data),
  status: (id: string, status: string) =>
    api.patch(`/tickets/${id}/status`, { status }),
  assign: (id: string, assignedTo: string | null) =>
    api.patch(`/tickets/${id}/assign`, { assignedTo }),
  comment: (id: string, text: string) =>
    api.post(`/tickets/${id}/comments`, { text }),
  delete: (id: string) => api.delete(`/tickets/${id}`),
};
