import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { store } from "./store/store";
import { NotificationHost } from "./components/common/NotificationHost";
import { RealtimeProvider } from "./components/common/RealtimeProvider";
import { theme } from "./theme/theme";
import App from "./App";
import "./index.css";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <BrowserRouter>
      <Provider store={store}>
        <App />
        <RealtimeProvider />
        <NotificationHost />
        <Toaster position="top-right" />
      </Provider>
    </BrowserRouter>
  </ThemeProvider>,
);
