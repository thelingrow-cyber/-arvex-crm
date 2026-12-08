// Mede o JS inicial comprimido (gzip e brotli) do build. [SA-0 · AC-6 · NFR-4]
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync, brotliCompressSync } from "node:zlib";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const pasta = fileURLToPath(new URL("../dist/assets/", import.meta.url));
const ORCAMENTO_KB = Number(process.env.ORCAMENTO_KB || 200);
let gz = 0, br = 0, cru = 0;
for (const f of readdirSync(pasta).filter(f => f.endsWith(".js"))) {
  const b = readFileSync(join(pasta, f)), g = gzipSync(b).length;
  cru += b.length; gz += g; br += brotliCompressSync(b).length;
  console.log(`${f}  ${(b.length / 1024).toFixed(1)} KB  gzip ${(g / 1024).toFixed(1)} KB`);
}
console.log(`TOTAL  ${(cru / 1024).toFixed(1)} KB  gzip ${(gz / 1024).toFixed(1)} KB  brotli ${(br / 1024).toFixed(1)} KB  (orçamento ${ORCAMENTO_KB} KB gzip)`);
if (gz / 1024 > ORCAMENTO_KB) { console.error("ACIMA DO ORÇAMENTO"); process.exit(1); }
