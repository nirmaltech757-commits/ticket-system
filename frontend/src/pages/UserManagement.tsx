import { useEffect, useState } from "react";
import { Button, MenuItem, Pagination, TextField, Chip } from "@mui/material";
import toast from "react-hot-toast";
import { useDebounce } from "../hooks/useDebounce";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  changeUserRole,
  changeUserStatus,
  fetchUsers,
} from "../store/slices/usersSlice";
export function UserManagement() {
  const dispatch = useAppDispatch();
  const { items: users, totalPages } = useAppSelector((state) => state.users);
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search);
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const load = () => {
    void dispatch(fetchUsers({ search: debounced, role, page, limit: 10 }))
      .unwrap()
      .catch(() => toast.error("Could not load users"));
  };
  useEffect(() => {
    load();
  }, [debounced, role, page]);
  useEffect(() => setPage(1), [debounced, role]);
  const changeRole = async (id: string, value: string) => {
    try {
      await dispatch(changeUserRole({ id, role: value })).unwrap();
      toast.success("Role updated");
      load();
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Could not update role");
    }
  };
  const changeStatus = async (id: string, current: boolean) => {
    try {
      await dispatch(changeUserStatus({ id, isActive: !current })).unwrap();
      toast.success("Status updated");
      load();
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Could not update status");
    }
  };
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">User management</h1>
        <p className="mt-1 text-sm text-slate-500">Roles and account access</p>
      </div>
      <div className="mb-4 flex gap-3">
        <TextField
          size="small"
          label="Search users"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <TextField
          select
          size="small"
          label="Role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">All roles</MenuItem>
          {["EMPLOYEE", "AGENT", "ADMIN"].map((v) => (
            <MenuItem key={v} value={v}>
              {v}
            </MenuItem>
          ))}
        </TextField>
      </div>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Created</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length ? (
                users.map((u) => (
                  <tr key={u._id} className="border-b last:border-0">
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {u.name}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {u.email}
                    </td>
                    <td className="px-5 py-4">
                      <TextField
                        select
                        size="small"
                        value={u.role}
                        onChange={(e) =>
                          changeRole(u._id || u.id || "", e.target.value)
                        }
                        sx={{ minWidth: 130 }}
                      >
                        {["EMPLOYEE", "AGENT", "ADMIN"].map((v) => (
                          <MenuItem key={v} value={v}>
                            {v}
                          </MenuItem>
                        ))}
                      </TextField>
                    </td>
                    <td className="px-5 py-4">
                      <Chip
                        size="small"
                        color={u.isActive ? "success" : "default"}
                        label={u.isActive ? "Active" : "Inactive"}
                      />
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500">
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString()
                        : "-"}
                    </td>
                    <td className="px-5 py-4">
                      {u.role === "ADMIN" ? (
                        <Chip size="small" label="Protected" />
                      ) : (
                        <Button
                          size="small"
                          color={u.isActive ? "error" : "primary"}
                          onClick={() =>
                            changeStatus(u._id || u.id || "", u.isActive)
                          }
                        >
                          {u.isActive ? "Deactivate" : "Activate"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-16 text-center text-sm text-slate-500"
                  >
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <Pagination
          page={page}
          count={totalPages}
          onChange={(_, v) => setPage(v)}
        />
      </div>
    </div>
  );
}
