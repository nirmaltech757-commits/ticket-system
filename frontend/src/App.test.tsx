import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "@mui/material";
import { describe, it, expect, vi } from "vitest";
vi.mock("./api/axios", () => ({
  api: {
    get: () => Promise.reject(new Error("No test server")),
    post: () => Promise.resolve({ data: { data: {} } }),
  },
}));
import { Provider } from "react-redux";
import { store } from "./store/store";
import { theme } from "./theme/theme";
import { Login } from "./pages/Login";

describe("Login page", () => {
  it("renders login fields", async () => {
    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <Provider store={store}>
            <Login />
          </Provider>
        </MemoryRouter>
      </ThemeProvider>,
    );
    await waitFor(() =>
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument(),
    );
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });
});
