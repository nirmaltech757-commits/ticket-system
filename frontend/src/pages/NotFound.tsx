import { Link } from "react-router-dom";
import { Button } from "@mui/material";
export function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center text-center">
      <div>
        <p className="text-6xl font-bold text-slate-200">404</p>
        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          Page not found
        </h1>
        <Button
          component={Link}
          to="/dashboard"
          variant="contained"
          sx={{ mt: 3 }}
        >
          Back to dashboard
        </Button>
      </div>
    </div>
  );
}
