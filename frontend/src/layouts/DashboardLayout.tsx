import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Avatar, IconButton } from "@mui/material";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const item = (to: string, label: string, icon: React.ReactNode) => (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${isActive ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"}`
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  );
  const leave = async () => {
    await logout();
    navigate("/login");
  };
  return (
    <div className="min-h-screen bg-[#f4f6fa] lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="hidden bg-[#0b1633] px-4 py-5 lg:flex lg:flex-col">
        <div className="mb-8 flex items-center gap-3 px-2 text-white">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-500">
            <ConfirmationNumberOutlinedIcon />
          </div>
          <span className="text-lg font-bold">TicketFlow</span>
        </div>
        <nav className="space-y-1">
          {item(
            "/dashboard",
            "Dashboard",
            <DashboardOutlinedIcon fontSize="small" />,
          )}
          {item(
            "/tickets",
            user?.role === "EMPLOYEE" ? "My Tickets" : "All Tickets",
            <ConfirmationNumberOutlinedIcon fontSize="small" />,
          )}
          {item(
            "/tickets/new",
            "Create Ticket",
            <AddCircleOutlineIcon fontSize="small" />,
          )}
          {user?.role === "ADMIN" &&
            item(
              "/users",
              "User Management",
              <PeopleOutlineIcon fontSize="small" />,
            )}
        </nav>
        <div className="mt-auto border-t border-white/10 pt-4">
          <div className="mb-3 flex items-center gap-3 px-2">
            <Avatar sx={{ width: 34, height: 34, bgcolor: "#2563eb" }}>
              {user?.name?.[0]}
            </Avatar>
            <div className="min-w-0 text-white">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="text-xs text-slate-400">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={leave}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5"
          >
            <LogoutOutlinedIcon fontSize="small" />
            Logout
          </button>
        </div>
      </aside>
      <main className="min-w-0 pb-20 lg:pb-0">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 lg:px-8">
          <p className="font-bold text-slate-800 lg:hidden">TicketFlow</p>
          <div className="hidden sm:block text-sm text-slate-500">
            Enterprise Support
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 sm:block">
              {user?.role}
            </span>
            <Avatar sx={{ width: 36, height: 36, bgcolor: "#1d4ed8" }}>
              {user?.name?.[0]}
            </Avatar>
            <IconButton
              className="lg:hidden"
              onClick={leave}
              aria-label="Logout"
            >
              <LogoutOutlinedIcon />
            </IconButton>
          </div>
        </header>
        <div className="p-3 sm:p-4 md:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid h-16 grid-cols-4 border-t border-slate-200 bg-white px-2 pb-safe lg:hidden">
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            `flex min-w-0 flex-col items-center justify-center gap-1 text-[11px] ${isActive ? "text-blue-700" : "text-slate-500"}`
          }
        >
          <HomeOutlinedIcon fontSize="small" />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/tickets"
          className={({ isActive }) =>
            `flex min-w-0 flex-col items-center justify-center gap-1 text-[11px] ${isActive ? "text-blue-700" : "text-slate-500"}`
          }
        >
          <ReceiptLongOutlinedIcon fontSize="small" />
          <span>{user?.role === "EMPLOYEE" ? "My tickets" : "Tickets"}</span>
        </NavLink>
        <NavLink
          to="/tickets/new"
          className={({ isActive }) =>
            `flex min-w-0 flex-col items-center justify-center gap-1 text-[11px] ${isActive ? "text-blue-700" : "text-slate-500"}`
          }
        >
          <AddCircleOutlineIcon fontSize="small" />
          <span>New</span>
        </NavLink>
        {user?.role === "ADMIN" ? (
          <NavLink
            to="/users"
            className={({ isActive }) =>
              `flex min-w-0 flex-col items-center justify-center gap-1 text-[11px] ${isActive ? "text-blue-700" : "text-slate-500"}`
            }
          >
            <PeopleOutlineIcon fontSize="small" />
            <span>Users</span>
          </NavLink>
        ) : (
          <button
            type="button"
            onClick={leave}
            className="flex min-w-0 flex-col items-center justify-center gap-1 text-[11px] text-slate-500"
          >
            <PersonOutlineIcon fontSize="small" />
            <span>Logout</span>
          </button>
        )}
      </nav>
    </div>
  );
}
