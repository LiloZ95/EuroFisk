import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "lenis/dist/lenis.css"; // tiny; only applies once Lenis adds the `lenis` class to <html>
import "./styles/index.css";

const root = document.getElementById("root")!;
const app = <App />;
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
