// Monta a saída da prévia na Vercel: o CRM na raiz (como em produção) e a sede
// em /sede/. Só roda em deploys do branch master (prévias); o main (produção)
// não tem vercel.json e continua publicando o index.html como hoje. [SA-0 · 1.3 · PD-2]
import { copyFileSync, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const raiz = fileURLToPath(new URL("../../../", import.meta.url));
const saida = join(raiz, "saida-vercel");
const copiar = (de, para) => { mkdirSync(para, { recursive: true }); for (const e of readdirSync(de, { withFileTypes: true })) e.isDirectory() ? copiar(join(de, e.name), join(para, e.name)) : copyFileSync(join(de, e.name), join(para, e.name)); };
if (existsSync(saida)) rmSync(saida, { recursive: true });
mkdirSync(saida, { recursive: true });
copyFileSync(join(raiz, "docs/crm/index.html"), join(saida, "index.html"));
copiar(join(raiz, "apps/sede/dist"), join(saida, "sede"));
console.log("saída montada em saida-vercel/ (CRM na raiz, sede em /sede/)");
