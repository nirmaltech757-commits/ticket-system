import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconButton, InputAdornment, Button, TextField } from "@mui/material";
import ConfirmationNumberIcon from "@mui/icons-material/ConfirmationNumber";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../hooks/useAuth";
import { useNotify } from "../hooks/useNotify";

const schema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80),
    email: z.string().trim().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your password"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignupForm = z.infer<typeof schema>;

export function Signup() {
  const { user, register } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>({ resolver: zodResolver(schema) });

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (values: SignupForm) => {
    setLoading(true);
    try {
      await register(values.name, values.email, values.password);
      notify.success("Account created. Sign in to continue.");
      navigate("/login", { replace: true });
    } catch (error: any) {
      notify.error(error.response?.data?.message || "Could not create account");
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
            Start resolving issues
          </p>
          <h1 className="max-w-lg text-5xl font-bold leading-tight">
            Create tickets. Track progress. Stay informed.
          </h1>
        </div>
        <p className="relative z-10 text-sm text-slate-400">
          Enterprise Ticket Management
        </p>
      </section>

      <main className="flex items-center justify-center px-6 py-10 sm:px-10">
        <form onSubmit={handleSubmit(submit)} className="w-full max-w-[420px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-white">
              <ConfirmationNumberIcon fontSize="small" />
            </div>
            <b className="text-xl">TicketFlow</b>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Create account</h1>
          <p className="mt-2 text-sm text-slate-500">
            Create an Employee profile to submit and track tickets.
          </p>

          <div className="mt-7 space-y-4">
            <TextField
              fullWidth
              label="Full name"
              {...registerField("name")}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
            <TextField
              fullWidth
              label="Email address"
              type="email"
              {...registerField("email")}
              error={!!errors.email}
              helperText={errors.email?.message}
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? "text" : "password"}
              {...registerField("password")}
              error={!!errors.password}
              helperText={errors.password?.message}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((value) => !value)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              fullWidth
              label="Confirm password"
              type={showPassword ? "text" : "password"}
              {...registerField("confirmPassword")}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
              sx={{ height: 48 }}
            >
              {loading ? "Creating account..." : "Create account"}
            </Button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link className="font-semibold text-blue-700" to="/login">
                Sign in
              </Link>
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}
