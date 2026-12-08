// Aplica UMA migration na PRODUÇÃO. Padrão = ENSAIO (aplica numa transação e desfaz). --gravar só com o OK do Vitor.
// Uso: node supabase/aplicar/uma.mjs <arquivo-da-migration.sql> [--gravar]
import pg from "pg";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const nome = basename(process.argv[2] || "");
const GRAVAR = process.argv.includes("--gravar");
const arq = join(raiz, "migrations", nome);
if (!nome || !existsSync(arq)) { console.error("uso: node supabase/aplicar/uma.mjs <migration.sql> [--gravar]"); process.exit(2); }
if (!process.env.SUPABASE_DB_URL) { console.error("falta SUPABASE_DB_URL"); process.exit(2); }
const db = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
await db.connect();
const leads = async () => (await db.query("select count(*)::int n from public.leads")).rows[0].n;
const antes = await leads();
await db.query("begin");
let ok = true;
try { await db.query(readFileSync(arq, "utf8")); console.log("ok     " + nome); }
catch (e) { ok = false; console.log("FALHOU " + nome + ": " + e.message); }
if (ok && (await leads()) !== antes) { ok = false; console.log("FALHOU leads mudaram de número"); }
if (GRAVAR && ok) { await db.query("commit"); console.log("\nGRAVADO na produção."); }
else { await db.query("rollback"); console.log(`\n${ok ? "" : "FALHA · "}ensaio: nada gravado (ROLLBACK).`); }
await db.end(); process.exit(ok ? 0 : 1);