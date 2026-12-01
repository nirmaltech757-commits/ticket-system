export type Role = "EMPLOYEE" | "AGENT" | "ADMIN";
export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt?: string;
}
