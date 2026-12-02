import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { openRemoteHome } from "./lib/remote-home";

// through EverClaw's proxy on a phone the home page opens instead; the editor renders when that does not happen
void openRemoteHome().then((leaving) => {
  if (leaving) return;
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
