import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
import "./index.css";

<<<<<<< HEAD
// Handle uncaught promise rejections
window.addEventListener("unhandledrejection", (event) => {
  console.error("Unhandled promise rejection:", event.reason);
  // Prevent the default error handling (which would crash the app)
  event.preventDefault();
});

// Handle global errors
window.addEventListener("error", (event) => {
  console.error("Global error:", event.error);
});

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(<App />);
} else {
  console.error("Root element not found!");
}
=======
createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
>>>>>>> c7fd2cb4e939e175bbd0a322e0c70f7bbb7d01ed
