import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import { Button, TextField, MenuItem } from "@mui/material";
import { useNotify } from "../hooks/useNotify";
import { useAppDispatch } from "../store/hooks";
import { createTicket } from "../store/slices/ticketsSlice";
const schema = z.object({
  title: z.string().min(5, "Minimum 5 characters").max(120),
  description: z.string().min(1, "Description is required"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
});
type Form = z.infer<typeof schema>;
export function CreateTicket() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const notify = useNotify();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { priority: "MEDIUM" },
  });
  const submit = async (data: Form) => {
    setLoading(true);
    try {
      const ticket = await dispatch(createTicket(data)).unwrap();
      notify.success("Ticket created");
      navigate(`/tickets/${ticket._id}`);
    } catch (e: any) {
      notify.error(e.response?.data?.message || "Could not create ticket");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Create ticket</h1>
        <p className="mt-1 text-sm text-slate-500">
          Provide enough detail for the support team
        </p>
      </div>
      <form
        onSubmit={handleSubmit(submit)}
        className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm md:p-7"
      >
        <div className="space-y-5">
          <TextField
            fullWidth
            label="Ticket title"
            {...register("title")}
            error={!!errors.title}
            helperText={errors.title?.message}
          />
          <TextField
            fullWidth
            multiline
            minRows={7}
            label="Description"
            {...register("description")}
            error={!!errors.description}
            helperText={errors.description?.message}
          />
          <TextField
            select
            label="Priority"
            {...register("priority")}
            defaultValue="MEDIUM"
          >
            <MenuItem value="LOW">Low</MenuItem>
            <MenuItem value="MEDIUM">Medium</MenuItem>
            <MenuItem value="HIGH">High</MenuItem>
          </TextField>
          <div className="flex justify-end gap-3 border-t pt-5">
            <Button onClick={() => navigate("/tickets")} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {loading ? "Creating..." : "Create ticket"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
