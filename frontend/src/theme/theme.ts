import { createTheme } from "@mui/material/styles";
export const theme = createTheme({
  palette: { primary: { main: "#2563eb" }, background: { default: "#f4f6fa" } },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: "Manrope, Inter, sans-serif",
    button: { textTransform: "none", fontWeight: 700 },
  },
});
