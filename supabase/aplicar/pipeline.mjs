// Grava a pipeline automática na PRODUÇÃO (migration 20270128000100). Padrão = ENSAIO (ROLLBACK). --gravar só com o OK do Vitor.
// No ensaio, mostra o que a parte dos FATOS mudaria hoje (contagem por regra) e confere o pg_cron.
// Uso: node supabase/aplicar/pipeline.mjs [--gravar]
import pg from "pg";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const GRAVAR = process.argv.includes("--gravar");
if (!process.env.SUPABASE_DB_URL) { console.error("falta SUPABASE_DB_URL"); process.exit(2); }
const db = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
await db.connect();
const um = async (sql, p) => (await db.query(sql, p)).rows[0];
let falhas = 0; const ok = (b, m) => { console.log((b ? "ok     " : "FALHOU ") + m); if (!b) falhas++; };

ok(!(await um("select to_regclass('public.pipeline_mudancas') is not null e")).e, "a pipeline automática ainda não está na produção");
ok(!!(await um("select to_regprocedure('public.pipeline_fatos(boolean)') is null e")).e, "função de fatos ainda não existe");
// backup só do que pode mudar: status, próximo passo, data de reabordar e motivo de perda de cada lead
const pasta = join(process.env.LOCALAPPDATA || ".", "ARVEX", "backups"); mkdirSync(pasta, { recursive: true });
const bk = (await db.query("select id, status, proximo_passo, reabordar_em, motivo_perda from public.leads")).rows;
const arq = join(pasta, `leads-antes-pipeline-${new Date().toISOString().replace(/[:.]/g, "-")}.json`); writeFileSync(arq, JSON.stringify(bk));
ok(bk.length > 0, `backup: ${bk.length} leads (status e campos que a pipeline mexe) em ${arq}`);
if (falhas) { await db.end(); process.exit(1); }

await db.query("begin");
try {
  await db.query(readFileSync(join(raiz, "migrations", "20270128000100_pipeline_auto.sql"), "utf8"));
  ok(true, "migration 20270128000100_pipeline_auto.sql");
  const fatos = (await db.query("select para, motivo, count(*)::int n from public.pipeline_fatos(false) group by 1, 2 order by 3 desc")).rows;
  ok(true, "fatos de hoje (prévia, nada muda): " + (fatos.map(f => `${f.motivo} → ${f.para}: ${f.n}`).join(" · ") || "nenhum"));
  ok((await um("select count(*)::int n from cron.job where jobname = 'pipeline-fatos'")).n === 1, "pg_cron: fatos de hora em hora (minuto 15)");
  ok(!(await um("select has_function_privilege('anon', 'public.pipeline_fatos(boolean)', 'execute') p")).p, "ninguém de fora roda os fatos");
  const fu = (await um("select count(*)::int n from public.funcionarios_ia where slug = 'follow-up'")).n;
  ok(fu === 1, "o Follow-up existe (é o crachá da leitura da conversa)");
  const total = (await um("select count(*)::int n from public.leads")).n;
  ok(total === bk.length, "nenhum lead some");
} catch (e) { ok(false, "erro: " + e.message); }

if (GRAVAR && !falhas) { await db.query("commit"); console.log("\nGRAVADO na produção. Os fatos rodam no minuto 15 de cada hora."); }
else { await db.query("rollback"); console.log(`\n${falhas ? falhas + " FALHA(S) · " : ""}ensaio: nada gravado (ROLLBACK).`); }
await db.end(); process.exit(falhas ? 1 : 0);