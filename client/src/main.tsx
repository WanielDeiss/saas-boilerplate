import { createRoot } from "react-dom/client";
import "./shared/lib/i18n"; // Initialize i18next
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
