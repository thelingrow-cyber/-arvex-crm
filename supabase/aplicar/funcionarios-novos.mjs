// Grava os 5 funcionários novos do Comercial e do Financeiro na PRODUÇÃO (migration 20270127000100, gerada por
// supabase/seed/gera-funcionarios-novos.cjs). Padrão = ENSAIO (ROLLBACK). Só grava com --gravar, com o OK do Vitor.
// Uso: node supabase/aplicar/funcionarios-novos.mjs [--gravar]
import pg from "pg";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const GRAVAR = process.argv.includes("--gravar");
if (!process.env.SUPABASE_DB_URL) { console.error("falta SUPABASE_DB_URL"); process.exit(2); }
const db = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
await db.connect();
const um = async (sql, p) => (await db.query(sql, p)).rows[0];
let falhas = 0; const ok = (b, m) => { console.log((b ? "ok     " : "FALHOU ") + m); if (!b) falhas++; };
const NOVOS = ["follow-up", "coach-call", "cobranca", "caixa", "contas-fixas"];

const antes = (await um("select count(*)::int n from public.funcionarios_ia")).n;
ok((await um("select count(*)::int n from public.funcionarios_ia where slug = any($1)", [NOVOS])).n === 0, `os novos ainda não estão na produção (hoje: ${antes} funcionários)`);
const diretor = (await um("select m.user_id from public.membros m join public.contas c on c.id = m.conta_id where c.slug = 'arvex' and m.papel = 'diretor' limit 1"))?.user_id;
const cindy = (await um("select id from public.contas where slug = 'cindy'")).id;
if (falhas) { await db.end(); process.exit(1); }

await db.query("begin");
try {
  await db.query(readFileSync(join(raiz, "migrations", "20270127000100_funcionarios_comercial_financeiro.sql"), "utf8"));
  ok((await um("select count(*)::int n from public.funcionarios_ia")).n === antes + 5, `${antes} + 5 funcionários`);
  ok((await um("select count(*)::int n from public.funcionarios_ia where slug = any($1) and status = 'desenho'", [NOVOS])).n === 5, "os 5 em desenho");
  ok((await um("select count(*)::int n from public.rotinas r join public.funcionarios_ia f on f.id = r.funcionario_id where f.slug = any($1) and not r.ligada", [NOVOS])).n === 5, "5 rotinas, todas desligadas");
  ok((await um("select count(*)::int n from public.rotinas where ligada")).n === 2, "rotinas ligadas seguem só Maestro e Rui");
  await db.query("savepoint v");
  await db.query("select set_config('request.jwt.claim.sub', $1, true)", [diretor]); await db.query("set local role authenticated");
  const cartao = (await db.query("select nome from public.resumo_instalados() where conta_id = $1 order by nome", [cindy])).rows.map(r => r.nome);
  const sala = (await db.query("select f.nome from public.funcionarios_ia f join public.salas s on s.id = f.sala_id where s.slug = 'financeiro' order by f.nome")).rows.map(r => r.nome);
  await db.query("rollback to savepoint v");
  ok(cartao.includes("Cobrança") && cartao.includes("Follow-up"), `cartão da Cindy: ${cartao.join(", ")}`);
  ok(sala.includes("Caixa"), `sala Financeiro: ${sala.join(", ")}`);
} catch (e) { ok(false, "erro: " + e.message); }

if (GRAVAR && !falhas) { await db.query("commit"); console.log("\nGRAVADO na produção."); }
else { await db.query("rollback"); console.log(`\n${falhas ? falhas + " FALHA(S) · " : ""}ensaio: nada gravado (ROLLBACK).`); }
await db.end(); process.exit(falhas ? 1 : 0);