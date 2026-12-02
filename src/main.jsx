import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { LangProvider } from "./lib/i18n";

// Each page loads only its own code and styles.
const App = lazy(() => import("./App"));

// The admin page is only loaded when someone opens /admin.
const Admin = lazy(() => import("./admin/Admin"));
const isAdmin = window.location.pathname.replace(/\/+$/, "") === "/admin";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {isAdmin
      ? <Suspense fallback={null}><Admin /></Suspense>
      : <LangProvider><Suspense fallback={null}><App /></Suspense></LangProvider>}
  </StrictMode>
);
