// Roda a fatia 0 no projeto de ensaio do Supabase (arvex-crm-ensaio), com o pgTAP de verdade.
// NUNCA aponte para a produção: o script recusa o ref do arvex-crm.
// Conexão: SUPABASE_ENSAIO_DB_URL = endereço completo, ou só a senha (aí monta o endereço direto com SUPABASE_ENSAIO_REF).
// Uso: npm --prefix supabase/tests/_local ci && node supabase/tests/_local/rodar-ensaio.mjs
import pg from "pg";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const PRODUCAO = "sgeoikzyahhdrncesbpn";
const aqui = dirname(fileURLToPath(import.meta.url)), raiz = join(aqui, "..", "..");
const ler = p => readFileSync(p, "utf8");
const v = process.env.SUPABASE_ENSAIO_DB_URL || "";
const ref = process.env.SUPABASE_ENSAIO_REF || "sfmernwozkrkbdhkekyi";
const url = /^postgres(ql)?:\/\//.test(v) ? v : `postgresql://postgres:${encodeURIComponent(v)}@db.${ref}.supabase.co:5432/postgres`;
if (!v) { console.error("defina SUPABASE_ENSAIO_DB_URL"); process.exit(2); }
if (url.includes(PRODUCAO)) { console.error("RECUSADO: isso é a produção"); process.exit(2); }

const migs = readdirSync(join(raiz, "migrations")).filter(f => f.endsWith(".sql")).sort();
const testes = readdirSync(join(raiz, "tests")).filter(d => d.startsWith("fatia") || d === "acesso-cruzado").sort().flatMap(d => readdirSync(join(raiz, "tests", d)).filter(f => f.endsWith(".sql")).sort().map(f => d + "/" + f));
const db = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await db.connect();
let falhas = 0;
const ok = (b, m) => { console.log((b ? "ok     " : "FALHOU ") + m); if (!b) falhas++; };
const existe = async t => (await db.query("select to_regclass($1) is not null e", [t])).rows[0].e;
const retrato = async () => (await db.query(`
  select string_agg(x, E'\n' order by x) r from (
    select 'col ' || table_name || '.' || column_name || ' ' || data_type || ' ' || is_nullable x from information_schema.columns where table_schema = 'public'
    union all select 'pol ' || tablename || '.' || policyname || ' ' || permissive || ' ' || cmd from pg_policies where schemaname = 'public'
    union all select 'fn ' || p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'
    union all select 'trg ' || event_object_table || '.' || trigger_name || ' ' || event_manipulation from information_schema.triggers where trigger_schema = 'public'
    union all select 'idx ' || indexname from pg_indexes where schemaname = 'public'
  ) s`)).rows[0].r;
const rodarTestes = async rotulo => {
  for (const t of testes) {
    try {
      const res = [].concat(await db.query(ler(join(raiz, "tests", t))));
      const linhas = res.flatMap(r => (r.rows || []).flatMap(o => Object.values(o))).filter(x => typeof x === "string");
      const ruins = linhas.filter(l => /^not ok/.test(l) || /Looks like you (failed|planned)/.test(l));
      const bons = linhas.filter(l => /^ok \d/.test(l)).length;
      ok(!ruins.length, `${rotulo} ${t} · ${bons} ok${ruins.length ? " · " + ruins.join(" | ") : ""}`);
    } catch (e) { ok(false, `${rotulo} ${t}: ${e.message}`); try { await db.query("rollback"); } catch {} }
  }
};

await db.query("create extension if not exists pgtap with schema extensions");
// --limpar: desfaz a fatia 0 que já estiver no ensaio antes de começar (para testar migrations alteradas)
if (process.argv.includes("--limpar") && (await existe("public.contas"))) for (const m of [...migs].reverse()) await db.query(ler(join(raiz, "rollback", m)));
if (!(await existe("public.projetos_frentes"))) { await db.query(ler(join(aqui, "base-crm.sql"))); ok(true, "base do CRM aplicada no ensaio"); }
if (!(await existe("public.leads"))) { await db.query(ler(join(aqui, "base-crm-pipeline.sql"))); ok(true, "base da pipeline aplicada no ensaio"); }
if (!(await existe("public.meetings"))) { await db.query(ler(join(aqui, "base-crm-calls.sql"))); ok(true, "base das calls aplicada no ensaio"); }
if (!(await existe("public.clientes_cs"))) { await db.query(ler(join(aqui, "base-crm-cs.sql"))); ok(true, "base do CS aplicada no ensaio"); }
const base = await retrato();
if (!(await existe("public.contas"))) for (const m of migs) {
  try { await db.query(ler(join(raiz, "migrations", m))); ok(true, "migration " + m); } catch (e) { ok(false, "migration " + m + ": " + e.message); }
}
await rodarTestes("teste");
for (const m of [...migs].reverse()) { try { await db.query(ler(join(raiz, "rollback", m))); ok(true, "volta " + m); } catch (e) { ok(false, "volta " + m + ": " + e.message); } }
const depois = await retrato();
ok(depois === base, "AC-9 depois das voltas, o esquema do ensaio é igual ao de antes das migrations");
for (const m of migs) { try { await db.query(ler(join(raiz, "migrations", m))); } catch (e) { ok(false, "reaplicar " + m + ": " + e.message); } }
await rodarTestes("de novo");
await db.end();
console.log(falhas ? `\n${falhas} FALHA(S)` : "\ntudo verde no ensaio"); process.exit(falhas ? 1 : 0);
