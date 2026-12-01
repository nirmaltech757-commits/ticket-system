import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { userApi } from "../../api/user.api";
import type { User } from "../../types/auth.types";

interface UsersState {
  items: User[];
  totalPages: number;
  loading: boolean;
  error: string | null;
}

const initialState: UsersState = {
  items: [],
  totalPages: 1,
  loading: false,
  error: null,
};

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async (params: Record<string, string | number>) => {
    const response = await userApi.list(params);
    return {
      items: response.data.data as User[],
      totalPages: response.data.pagination.totalPages || 1,
    };
  },
);

export const changeUserRole = createAsyncThunk(
  "users/changeRole",
  async ({ id, role }: { id: string; role: string }) => {
    const response = await userApi.role(id, role);
    return response.data.data as User;
  },
);

export const changeUserStatus = createAsyncThunk(
  "users/changeStatus",
  async ({ id, isActive }: { id: string; isActive: boolean }) => {
    const response = await userApi.status(id, isActive);
    return response.data.data as User;
  },
);

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.items = action.payload.items;
        state.totalPages = action.payload.totalPages;
        state.loading = false;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Could not load users";
      })
      .addCase(changeUserRole.fulfilled, (state, action) => {
        state.items = state.items.map((user) =>
          (user._id || user.id) === (action.payload._id || action.payload.id)
            ? action.payload
            : user,
        );
      })
      .addCase(changeUserStatus.fulfilled, (state, action) => {
        state.items = state.items.map((user) =>
          (user._id || user.id) === (action.payload._id || action.payload.id)
            ? action.payload
            : user,
        );
      });
  },
});

export default usersSlice.reducer;
