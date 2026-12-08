import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// o corpo começa como página comum (rola); a sede troca para orbita/mapa/sistema, como no protótipo
document.body.dataset.modo = "pagina";

createRoot(document.getElementById("raiz")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
