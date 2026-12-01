import { api } from "./axios";
export const userApi = {
  list: (params: any) => api.get("/users", { params }),
  role: (id: string, role: string) => api.patch(`/users/${id}/role`, { role }),
  status: (id: string, isActive: boolean) =>
    api.patch(`/users/${id}/status`, { isActive }),
  agents: () => api.get("/users", { params: { role: "AGENT", limit: 100 } }),
};
