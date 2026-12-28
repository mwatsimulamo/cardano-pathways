import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/fonts.css";
import "@/app/i18n";
import { initTheme } from "@/app/theme";
import { AppRouter } from "@/app/router";
import "@/index.css";
import "@/wayfinding.css";
import "@/explorations.css";

initTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppRouter />
  </StrictMode>,
);
