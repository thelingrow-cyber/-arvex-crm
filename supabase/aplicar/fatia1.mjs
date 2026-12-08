// Aplica a fatia 1 na PRODUÇÃO: SA-3 · 3.1 (funcionários de IA, rotinas, ligações), SA-5 · 4.1 (eventos e tokens)
// SA-7 · 5.1 (semanas e fila do OK), SA-12 · 8.1 (resumo da sala Clientes) e SA-15 · 10.1 (funcionários instalados).
// Padrão = ENSAIO: tudo numa transação, confere e desfaz (ROLLBACK). Só grava com --gravar, depois do OK do Vitor.
// Antes de qualquer coisa, salva um backup das salas (a única tabela existente que a fatia altera: ganha uma unique).
// Uso: node supabase/aplicar/fatia1.mjs            (ensaio, desfaz no fim)
//      node supabase/aplicar/fatia1.mjs --gravar   (grava)
import pg from "pg";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const GRAVAR = process.argv.includes("--gravar");
const url = process.env.SUPABASE_DB_URL;
if (!url) { console.error("falta SUPABASE_DB_URL"); process.exit(2); }
const migs = readdirSync(join(raiz, "migrations")).filter(f => ["2026121000", "2026121400", "2026121700", "2027010800", "2027011800", "2027012600"].some(p => f.startsWith(p)) && f.endsWith(".sql")).sort();
const db = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await db.connect();
const um = async (sql, p) => (await db.query(sql, p)).rows[0];
let falhas = 0; const ok = (b, m) => { console.log((b ? "ok     " : "FALHOU ") + m); if (!b) falhas++; };

// 0. pré-condições e backup (só leitura), fora do repositório
ok(!!(await um("select to_regclass('public.salas') is not null e")).e, "a fatia 0 está na produção");
ok(!(await um("select to_regclass('public.funcionarios_ia') is not null e")).e, "a fatia 1 ainda não está na produção");
ok(migs.length === 7, `migrations novas: ${migs.join(", ")}`);
const pasta = join(process.env.LOCALAPPDATA || ".", "ARVEX", "backups");
mkdirSync(pasta, { recursive: true });
const salas = (await db.query("select * from public.salas")).rows;
const arq = join(pasta, `salas-antes-fatia1-${new Date().toISOString().replace(/[:.]/g, "-")}.json`); writeFileSync(arq, JSON.stringify(salas));
ok(salas.length > 0, `backup: ${salas.length} salas em ${arq}`);
const nTarefas = (await um("select count(*)::int n from public.projetos_tarefas")).n;
const diretores = (await db.query("select m.user_id from public.membros m join public.contas c on c.id = m.conta_id where c.slug = 'arvex' and m.papel = 'diretor' and m.arquivado_em is null")).rows.map(r => r.user_id);
ok(diretores.length >= 2, `${diretores.length} diretores na ARVEX`);
if (falhas) { await db.end(); process.exit(1); }

await db.query("begin");
try {
  for (const m of migs) { await db.query(readFileSync(join(raiz, "migrations", m), "utf8")); ok(true, "migration " + m); }
  const f = await um(`select count(*)::int n, count(*) filter (where tipo = 'bot')::int bots, count(*) filter (where tipo = 'especialista')::int esp,
                      count(*) filter (where centro)::int centro, string_agg(slug, ',') filter (where centro) quem from public.funcionarios_ia`);
  ok(f.n === 57 && f.bots === 8 && f.esp === 49, `57 funcionários: ${f.bots} bots e ${f.esp} especialistas`);
  ok(f.centro === 1 && f.quem === "gerente", `um só no centro: ${f.quem}`);
  const r = await um(`select count(*)::int n, string_agg(f.slug, ',' order by f.slug) filter (where r.ligada) ligadas from public.rotinas r join public.funcionarios_ia f on f.id = r.funcionario_id`);
  ok(r.ligadas === "maestro,rui", `rotinas: ${r.n}, ligadas só ${r.ligadas}`);
  const l = (await um("select count(*)::int n from public.ligacoes")).n;
  ok(l === 5, `${l} ligações do MAPA`);
  ok((await um("select count(*)::int n from public.funcionarios_ia f left join public.salas s on s.id = f.sala_id where f.sala_id is not null and s.id is null")).n === 0, "todo funcionário com sala aponta para sala que existe");
  ok((await um("select count(*)::int n from public.projetos_tarefas")).n === nTarefas, "nenhuma tarefa mudou de número");
  // RLS: cada diretor vê os 57; quem não é membro não vê nada
  const como = async (uid) => {
    await db.query("savepoint ver");
    await db.query("select set_config('request.jwt.claim.sub', $1, true)", [uid]); await db.query("set local role authenticated");
    const x = await um("select (select count(*) from public.funcionarios_ia)::int f, (select count(*) from public.rotinas)::int r, (select count(*) from public.ligacoes)::int l");
    await db.query("rollback to savepoint ver");
    return x;
  };
  for (const [i, d] of diretores.entries()) { const x = await como(d); ok(x.f === 57 && x.r === r.n && x.l === l, `diretor ${i + 1} vê ${x.f} funcionários, ${x.r} rotinas, ${x.l} ligações`); }
  // eventos e tokens (SA-5): tabelas vazias, ninguém grava direto, registrar_evento só para o servidor, Realtime ligado
  ok((await um("select (select count(*) from public.eventos_trabalho) + (select count(*) from public.funcionarios_ia_tokens) n")).n == 0, "eventos e tokens nascem vazios");
  ok(!(await um("select has_function_privilege('authenticated', 'public.registrar_evento(text,text,text,text)', 'execute') p")).p, "usuário logado não chama registrar_evento");
  ok((await um("select has_function_privilege('service_role', 'public.registrar_evento(text,text,text,text)', 'execute') p")).p, "o servidor (service_role) chama registrar_evento");
  ok((await um("select count(*)::int n from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'eventos_trabalho'")).n === 1, "eventos_trabalho no Realtime");
  // semana e fila do OK (SA-7)
  ok((await um("select (select count(*) from public.semanas) + (select count(*) from public.fila_ok) n")).n == 0, "semanas e fila do OK nascem vazias");
  ok(!(await um("select has_function_privilege('authenticated', 'public.registrar_item_ok(text,text,text,text,text,text)', 'execute') p")).p, "usuário logado não grava na fila (só o servidor)");
  ok((await um("select count(*)::int n from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'fila_ok'")).n === 1, "fila_ok no Realtime");
  const vitorAcha = (await um(`select count(*)::int n from public.membros m join public.profiles p on p.id = m.user_id join public.contas c on c.id = m.conta_id
    where c.slug = 'arvex' and m.arquivado_em is null and lower(split_part(coalesce(p.display_name, $1), $2, 1)) = 'vitor'`, ["", " "])).n;
  ok(vitorAcha >= 1, `o gerente acha "vitor" entre os membros da ARVEX (${vitorAcha})`);
  // sala Clientes (SA-12): o diretor da ARVEX vê o cartão da Cindy; quem não é diretor é recusado
  const cindyId = (await um("select id from public.contas where slug = $1", ["cindy"])).id;   // lido como administrador
  await db.query("savepoint cli");
  await db.query("select set_config('request.jwt.claim.sub', $1, true)", [diretores[0]]); await db.query("set local role authenticated");
  const cli = (await db.query("select slug, abertas, travadas from public.resumo_clientes()")).rows;
  const inst = (await db.query("select r.nome, r.origem from public.resumo_instalados() r where r.conta_id = $1", [cindyId])).rows;
  await db.query("rollback to savepoint cli");
  ok(inst.some(f => f.nome === "Disparo" && f.origem === "atende"), `cartão da Cindy com funcionários: ${inst.map(f => f.nome + " (" + f.origem + ")").join(", ")}`);
  ok(cli.some(c => c.slug === "cindy"), `sala Clientes: ${cli.map(c => `${c.slug} (${c.abertas} abertas, ${c.travadas} travadas)`).join(", ") || "vazia"}`);
  ok((await um("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname in ('conta_e_sala_da_tarefa', 'projetos_tarefas_excluir', 'pode_frente') and has_function_privilege('anon', p.oid, 'execute')")).n === 0, "funções da fatia 0 e pode_frente fechadas para quem não fez login");
  const fora = await como("00000000-0000-0000-0000-0000000000ff");
  ok(fora.f === 0 && fora.r === 0 && fora.l === 0, "quem não é membro não vê nenhum funcionário");
} catch (e) { ok(false, "erro: " + e.message); }

if (GRAVAR && !falhas) { await db.query("commit"); console.log("\nGRAVADO na produção."); }
else { await db.query("rollback"); console.log(`\n${falhas ? falhas + " FALHA(S) · " : ""}ensaio: nada gravado (ROLLBACK).`); }
await db.end(); process.exit(falhas ? 1 : 0);
