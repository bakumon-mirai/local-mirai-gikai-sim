import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { TopPreviewClient } from "./app/dev/top-preview/_components/top-preview-client";
import "./index.css";

function App() {
  return (
    <div className="min-h-screen bg-mirai-surface py-8">
      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <TopPreviewClient />
      </main>
    </div>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
