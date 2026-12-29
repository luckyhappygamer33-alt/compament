import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.tsx";

import "./index.css";

if (import.meta.env.DEV) {
  import("./dev/testScene").then((commands) => {
    Object.assign(window, commands);
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
