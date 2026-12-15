// Roda a fatia 0 num Postgres em memória (PGlite): base do CRM → migrations → testes → voltas.
// Uso: npm --prefix supabase/tests/_local ci && node supabase/tests/_local/rodar.mjs
// É a rede de segurança local enquanto o projeto de ensaio (OQ-13) não existe. No CI roda o pgTAP de verdade.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, "..", "..");
const ler = p => readFileSync(p, "utf8");
const migs = readdirSync(join(raiz, "migrations")).filter(f => f.endsWith(".sql")).sort();
const testes = readdirSync(join(raiz, "tests")).filter(d => d.startsWith("fatia") || d === "acesso-cruzado").sort().flatMap(d => readdirSync(join(raiz, "tests", d)).filter(f => f.endsWith(".sql")).sort().map(f => d + "/" + f));

const retrato = async db => (await db.query(`
  select string_agg(x, E'\n' order by x) r from (
    select 'col ' || table_name || '.' || column_name || ' ' || data_type || ' ' || is_nullable x from information_schema.columns where table_schema = 'public'
    union all select 'pol ' || tablename || '.' || policyname || ' ' || permissive || ' ' || cmd from pg_policies where schemaname = 'public'
    union all select 'fn ' || p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
    union all select 'trg ' || event_object_table || '.' || trigger_name || ' ' || event_manipulation from information_schema.triggers where trigger_schema = 'public'
    union all select 'idx ' || indexname from pg_indexes where schemaname = 'public'
  ) s`)).rows[0].r;

let falhas = 0;
const ok = (b, m) => { console.log((b ? "ok     " : "FALHOU ") + m); if (!b) falhas++; };

const db = new PGlite();
await db.exec(ler(join(aqui, "base-auth-local.sql")));
await db.exec(ler(join(aqui, "base-crm.sql")));
await db.exec(ler(join(aqui, "base-crm-pipeline.sql")));
await db.exec(ler(join(aqui, "base-crm-calls.sql")));
await db.exec(ler(join(aqui, "base-crm-cs.sql")));
const antes = await retrato(db);
await db.exec(ler(join(aqui, "pgtap-minimo.sql")));
const comTap = await retrato(db);

for (const m of migs) {
  try { await db.exec(ler(join(raiz, "migrations", m))); ok(true, "migration " + m); }
  catch (e) { ok(false, "migration " + m + ": " + e.message); }
}
for (const t of testes) {
  try { const r = await db.exec(ler(join(raiz, "tests", t))); const fim = r.map(x => x.rows).flat().map(x => x.finish).filter(Boolean); ok(true, "teste " + t + " · " + fim.join(" ")); }
  catch (e) { ok(false, "teste " + t + ": " + e.message); try { await db.exec("rollback"); } catch {} }
}
// AC-9: as voltas, em ordem inversa, devolvem o banco ao estado anterior
for (const m of [...migs].reverse()) {
  try { await db.exec(ler(join(raiz, "rollback", m))); ok(true, "volta " + m); }
  catch (e) { ok(false, "volta " + m + ": " + e.message); }
}
const depois = await retrato(db);
ok(depois === comTap, "AC-9 depois das voltas, o esquema é igual ao de antes das migrations");
if (depois !== comTap) { const a = new Set(comTap.split("\n")), b = new Set(depois.split("\n")); console.log("sobrou:", [...b].filter(x => !a.has(x))); console.log("faltou:", [...a].filter(x => !b.has(x))); }
// e reaplicar tudo depois da volta também funciona
for (const m of migs) { try { await db.exec(ler(join(raiz, "migrations", m))); } catch (e) { ok(false, "reaplicar " + m + ": " + e.message); } }
ok(falhas === 0, "reaplicar as migrations depois da volta");
console.log(falhas ? `\n${falhas} FALHA(S)` : "\ntudo verde"); process.exit(falhas ? 1 : 0);
