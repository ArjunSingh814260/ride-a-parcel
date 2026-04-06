import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "@/store/store";
import { App } from "@/App";
import "@/index.css";

const el = document.getElementById("root");
if (!el) {
  throw new Error("Root element missing");
}

createRoot(el).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);
