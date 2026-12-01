import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ticketApi } from "../../api/ticket.api";
import type { Ticket } from "../../types/ticket.types";

interface TicketsState {
  items: Ticket[];
  current: Ticket | null;
  totalPages: number;
  loading: boolean;
  error: string | null;
}

const initialState: TicketsState = {
  items: [],
  current: null,
  totalPages: 1,
  loading: false,
  error: null,
};

export const fetchTickets = createAsyncThunk(
  "tickets/fetchTickets",
  async (params: Record<string, string | number>) => {
    const response = await ticketApi.list(params);
    return {
      items: response.data.data as Ticket[],
      totalPages: response.data.pagination.totalPages || 1,
    };
  },
);

export const fetchTicket = createAsyncThunk(
  "tickets/fetchTicket",
  async (id: string) => {
    const response = await ticketApi.get(id);
    return response.data.data as Ticket;
  },
);

export const createTicket = createAsyncThunk(
  "tickets/createTicket",
  async (data: { title: string; description: string; priority: string }) => {
    const response = await ticketApi.create(data);
    return response.data.data as Ticket;
  },
);

export const updateTicketStatus = createAsyncThunk(
  "tickets/updateStatus",
  async ({ id, status }: { id: string; status: string }) => {
    const response = await ticketApi.status(id, status);
    return response.data.data as Ticket;
  },
);

export const assignTicket = createAsyncThunk(
  "tickets/assign",
  async ({ id, assignedTo }: { id: string; assignedTo: string | null }) => {
    const response = await ticketApi.assign(id, assignedTo);
    return response.data.data as Ticket;
  },
);

export const addTicketComment = createAsyncThunk(
  "tickets/addComment",
  async ({ id, text }: { id: string; text: string }) => {
    const response = await ticketApi.comment(id, text);
    return response.data.data as Ticket;
  },
);

export const deleteTicket = createAsyncThunk(
  "tickets/delete",
  async (id: string) => {
    await ticketApi.delete(id);
    return id;
  },
);

const ticketsSlice = createSlice({
  name: "tickets",
  initialState,
  reducers: {
    ticketStatusUpdated(state, action: PayloadAction<Ticket>) {
      state.items = state.items.map((ticket) =>
        ticket._id === action.payload._id ? action.payload : ticket,
      );
      if (state.current?._id === action.payload._id) {
        state.current = action.payload;
      }
    },
    setCurrentTicket(state, action: PayloadAction<Ticket | null>) {
      state.current = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTickets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTickets.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.totalPages = action.payload.totalPages;
        state.loading = false;
      })
      .addCase(fetchTickets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Could not load tickets";
      })
      .addCase(fetchTicket.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTicket.fulfilled, (state, action) => {
        state.current = action.payload;
        state.loading = false;
      })
      .addCase(fetchTicket.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Could not load ticket";
      })
      .addCase(createTicket.fulfilled, (state, action) => {
        state.current = action.payload;
        state.items = [action.payload, ...state.items];
      })
      .addCase(updateTicketStatus.fulfilled, (state, action) => {
        state.current = action.payload;
        state.items = state.items.map((ticket) =>
          ticket._id === action.payload._id ? action.payload : ticket,
        );
      })
      .addCase(assignTicket.fulfilled, (state, action) => {
        state.current = action.payload;
        state.items = state.items.map((ticket) =>
          ticket._id === action.payload._id ? action.payload : ticket,
        );
      })
      .addCase(addTicketComment.fulfilled, (state, action) => {
        state.current = action.payload;
      })
      .addCase(deleteTicket.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (ticket) => ticket._id !== action.payload,
        );
        if (state.current?._id === action.payload) state.current = null;
      });
  },
});

export const { setCurrentTicket, ticketStatusUpdated } = ticketsSlice.actions;
export default ticketsSlice.reducer;
