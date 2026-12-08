import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// o corpo começa como página comum (rola); a sede troca para orbita/mapa/sistema, como no protótipo
document.body.dataset.modo = "pagina";

// Versão nova publicada: o service worker novo assume e a página recarrega uma vez (antes ficava presa na versão antiga
// até fechar todas as abas). Só recarrega se já havia uma versão controlando a página (na 1ª instalação, não).
if ("serviceWorker" in navigator) {
  const tinha = !!navigator.serviceWorker.controller;
  let recarregou = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (tinha && !recarregou) { recarregou = true; location.reload(); } });
  // procura versão nova ao voltar para a aba e a cada 10 min
  const procurar = () => navigator.serviceWorker.getRegistration("/sede/").then(r => r?.update()).catch(() => {});
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") procurar(); });
  setInterval(procurar, 10 * 60_000);
}

createRoot(document.getElementById("raiz")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
