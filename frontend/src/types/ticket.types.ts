import type { User } from "./auth.types";
export interface Comment {
  _id: string;
  text: string;
  author: User;
  createdAt: string;
}
export interface Ticket {
  _id: string;
  title: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  createdBy: User;
  assignedTo: User | null;
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}
