// Aplica a fatia 0 (SA-1) na PRODUÇÃO. Padrão = ENSAIO: tudo numa transação, confere e desfaz (ROLLBACK).
// Só grava com --gravar, e só depois do OK do Vitor na hora (regra do épico).
// Os diretores entram por id, lidos de variável de ambiente (o repositório é público: nada de e-mail aqui):
//   SEDE_VITOR=<uuid>  SEDE_GABRIEL=<uuid>
// Antes de qualquer coisa, salva um backup de projetos_frentes e projetos_tarefas fora do repositório.
// Uso: node supabase/aplicar/fatia0.mjs            (ensaio, desfaz no fim)
//      node supabase/aplicar/fatia0.mjs --gravar   (grava)
import pg from "pg";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const GRAVAR = process.argv.includes("--gravar");
const url = process.env.SUPABASE_DB_URL, vitor = process.env.SEDE_VITOR, gabriel = process.env.SEDE_GABRIEL;
if (!url || !vitor || !gabriel) { console.error("faltam SUPABASE_DB_URL, SEDE_VITOR ou SEDE_GABRIEL"); process.exit(2); }
const migs = readdirSync(join(raiz, "migrations")).filter(f => f.startsWith("2026120800") && f.endsWith(".sql")).sort();
const db = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await db.connect();
const um = async (sql, p) => (await db.query(sql, p)).rows[0];
let falhas = 0; const ok = (b, m) => { console.log((b ? "ok     " : "FALHOU ") + m); if (!b) falhas++; };

// 0. backup (só leitura), fora do repositório
const pasta = join(process.env.LOCALAPPDATA || ".", "ARVEX", "backups");
mkdirSync(pasta, { recursive: true });
const carimbo = new Date().toISOString().replace(/[:.]/g, "-");
const bk = { frentes: (await db.query("select * from public.projetos_frentes")).rows, tarefas: (await db.query("select * from public.projetos_tarefas")).rows };
const arq = join(pasta, `projetos-antes-fatia0-${carimbo}.json`); writeFileSync(arq, JSON.stringify(bk));
ok(bk.tarefas.length > 0, `backup: ${bk.frentes.length} frentes e ${bk.tarefas.length} tarefas em ${arq}`);
ok(!(await um("select to_regclass('public.contas') is not null e")).e, "a fatia 0 ainda não está na produção");
if (falhas) { await db.end(); process.exit(1); }

await db.query("begin");
try {
  for (const m of migs) { await db.query(readFileSync(join(raiz, "migrations", m), "utf8")); ok(true, "migration " + m); }
  // diretores e coordenadores
  for (const [u, n] of [[vitor, "Vitor"], [gabriel, "Gabriel"]]) {
    ok((await um("select count(*)::int n from auth.users where id = $1", [u])).n === 1, `${n} existe no login`);
    await db.query(`insert into public.membros (conta_id, user_id, papel) select id, $1, 'diretor' from public.contas where slug in ('arvex', 'outros-projetos')`, [u]);
  }
  await db.query(`update public.salas set coordenador = case when slug in ('comercial', 'financeiro') then $2::uuid else $1::uuid end
                  where conta_id = (select id from public.contas where slug = 'arvex')`, [vitor, gabriel]);
  // conferências
  ok((await um("select count(*)::int n from public.contas")).n === 3, "3 contas");
  ok((await um("select count(*)::int n from public.membros")).n === 4, "4 vínculos de diretor (2 pessoas × ARVEX e outros projetos)");
  ok((await um("select count(*)::int n from public.projetos_tarefas where conta_id is null")).n === 0, "toda tarefa tem conta");
  ok((await um("select count(*)::int n from public.projetos_tarefas")).n === bk.tarefas.length, "nenhuma tarefa sumiu");
  const semSala = (await um("select count(*)::int n from public.projetos_tarefas t join public.contas c on c.id = t.conta_id where c.slug = 'arvex' and t.sala_id is null")).n;
  ok(true, `tarefas da ARVEX sem sala (trilha fora do mapa): ${semSala}`);
  ok((await um("select count(*)::int n from public.projetos_tarefas t, json_populate_recordset(null::public.projetos_tarefas, $1::json) b where b.id = t.id and b.atualizado_em is distinct from t.atualizado_em", [JSON.stringify(bk.tarefas)])).n === 0, "atualizado_em de nenhuma tarefa mudou");
  await db.query("savepoint ver");
  await db.query("select set_config('request.jwt.claim.sub', $1, true)", [gabriel]); await db.query("set local role authenticated");
  const g = (await um("select string_agg(key, ',' order by key) k from public.projetos_frentes")).k;
  await db.query("rollback to savepoint ver");
  ok(g === "CD,LG,MP,OF,PS,VZ", `Gabriel passa a ver: ${g}`);
} catch (e) { ok(false, "erro: " + e.message); }

if (GRAVAR && !falhas) { await db.query("commit"); console.log("\nGRAVADO na produção."); }
else { await db.query("rollback"); console.log(`\n${falhas ? falhas + " FALHA(S) · " : ""}ensaio: nada gravado (ROLLBACK).`); }
await db.end(); process.exit(falhas ? 1 : 0);
