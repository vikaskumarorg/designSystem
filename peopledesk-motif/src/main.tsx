import React from "react";
import ReactDOM from "react-dom/client";
import { MotifProvider } from "@motif-ui/react";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@motif-ui/react/themes/default-theme.css";
import App from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotifProvider>
      <App />
    </MotifProvider>
  </React.StrictMode>
);
