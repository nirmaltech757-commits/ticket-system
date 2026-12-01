import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, Navigate, Link } from "react-router-dom";
import { Button, TextField, IconButton, InputAdornment } from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import { useAuth } from "../hooks/useAuth";
import { useNotify } from "../hooks/useNotify";
const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
type Form = z.infer<typeof schema>;
export function Login() {
  const { user, login } = useAuth();
  const notify = useNotify();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(schema) });
  if (user) return <Navigate to="/dashboard" replace />;
  const submit = async (data: Form) => {
    setLoading(true);
    try {
      const u = await login(data.email, data.password);
      notify.success("Welcome back");
      navigate("/dashboard", { replace: true });
    } catch (e: any) {
      notify.error(e.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[52%_48%]">
      <section className="relative hidden overflow-hidden bg-[#0b1633] p-12 text-white lg:flex lg:flex-col">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_20%,#2563eb55,transparent_28%),linear-gradient(135deg,#0b1633,#102653)]" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-blue-500">
            <ConfirmationNumberIcon />
          </div>
          <span className="text-xl font-bold">TicketFlow</span>
        </div>
        <div className="relative z-10 my-auto max-w-xl">
          <p className="mb-5 text-sm font-bold uppercase tracking-widest text-blue-300">
            Support operations, unified
          </p>
          <h1 className="max-w-lg text-5xl font-bold leading-tight">
            Resolve issues faster. Keep teams aligned.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-8 text-slate-300">
            One focused workspace for requests, ownership, and measurable
            resolution.
          </p>
        </div>
        <p className="relative z-10 text-sm text-slate-400">
          Enterprise Ticket Management
        </p>
      </section>
      <main className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit(submit)} className="w-full max-w-[420px]">
          <div className="mb-10 lg:hidden flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-white">
              <ConfirmationNumberIcon fontSize="small" />
            </div>
            <b className="text-xl">TicketFlow</b>
          </div>
          <h2 className="text-3xl font-bold text-slate-900">Welcome back</h2>
          <p className="mt-2 text-sm text-slate-500">
            Sign in to continue to your workspace
          </p>
          <div className="mt-8 space-y-5">
            <TextField
              fullWidth
              label="Email address"
              type="email"
              {...register("email")}
              error={!!errors.email}
              helperText={errors.email?.message}
            />
            <TextField
              fullWidth
              label="Password"
              type={show ? "text" : "password"}
              {...register("password")}
              error={!!errors.password}
              helperText={errors.password?.message}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShow((v) => !v)} edge="end">
                      {show ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <p className="text-center text-sm text-slate-500">
              New to TicketFlow?{" "}
              <Link className="font-semibold text-blue-700" to="/signup">
                Create an account
              </Link>
            </p>
            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
              sx={{ height: 48 }}
            >
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
