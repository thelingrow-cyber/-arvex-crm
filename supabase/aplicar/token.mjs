// Gera, lista ou revoga o token de um funcionário de IA (SA-5 · 4.4). Guia: docs/stories/sistema-arvex/plan/guia-tokens.md
// O token é gerado DENTRO do banco pela função gerar_token_funcionario, agindo como o diretor (Vitor), e vai direto para
// %LOCALAPPDATA%\ARVEX\tokens\<slug>. Nunca aparece na tela nem no repositório.
// Uso:
//   node supabase/aplicar/token.mjs listar
//   node supabase/aplicar/token.mjs gerar <slug> [--rotulo "máquina do Vitor"]            (ensaio: gera e desfaz)
//   node supabase/aplicar/token.mjs gerar <slug> [--rotulo "..."] --gravar                 (grava e salva o arquivo)
//   node supabase/aplicar/token.mjs revogar <slug> [--gravar]                               (revoga todos os ativos)
//   ... --conta viziom                                                                      (padrão: arvex)
// Banco: SUPABASE_DB_URL (produção). Diretor: SEDE_VITOR=<uuid> ou o perfil "Vitor".
import pg from "pg";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [acao, slug] = process.argv.slice(2);
const GRAVAR = process.argv.includes("--gravar");
const ir = process.argv.indexOf("--rotulo"), rotulo = ir > 0 ? process.argv[ir + 1] : null;
const ic = process.argv.indexOf("--conta"), conta = ic > 0 ? process.argv[ic + 1] : "arvex";   // a mesma sede serve a ARVEX, a Viziom e a Cindy
if (!["listar", "gerar", "revogar"].includes(acao) || (acao !== "listar" && !slug)) { console.error("uso: listar | gerar <slug> [--rotulo x] [--gravar] | revogar <slug> [--gravar]"); process.exit(2); }
if (!process.env.SUPABASE_DB_URL) { console.error("falta SUPABASE_DB_URL"); process.exit(2); }
const db = new pg.Client({ connectionString: process.env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
await db.connect();
const um = async (sql, p) => (await db.query(sql, p)).rows[0];
if (!(await um("select to_regclass('public.funcionarios_ia_tokens') is not null e")).e) { console.error("a fatia 1b (eventos e tokens) ainda não está neste banco"); process.exit(1); }

if (acao === "listar") {
  const r = (await db.query(`select f.slug, t.rotulo, to_char(t.criado_em, 'DD/MM HH24:MI') criado, to_char(t.ultimo_uso_em, 'DD/MM HH24:MI') uso,
    case when t.revogado_em is null then 'ativo' else 'revogado ' || to_char(t.revogado_em, 'DD/MM') end estado
    from public.funcionarios_ia_tokens t join public.funcionarios_ia f on f.id = t.funcionario_id order by f.slug, t.criado_em`)).rows;
  console.table(r); await db.end(); process.exit(0);
}

const vitor = process.env.SEDE_VITOR || (await um("select id from public.profiles where display_name = 'Vitor' and projetos limit 1"))?.id;
const f = await um("select id from public.funcionarios_ia where slug = $1 and arquivado_em is null and conta_id = (select id from public.contas where slug = $2)", [slug, conta]);
if (!vitor || !f) { console.error(!vitor ? "não achei o diretor Vitor" : `não há funcionário "${slug}" ativo na conta ${conta}`); process.exit(2); }

await db.query("begin");
try {
  await db.query("select set_config('request.jwt.claim.sub', $1, true)", [vitor]);
  await db.query("set local role authenticated");
  if (acao === "gerar") {
    const { t } = await um("select public.gerar_token_funcionario($1, $2) t", [f.id, rotulo]);
    if (!t?.startsWith("arvx_")) throw new Error("token fora do formato");
    if (GRAVAR) {
      await db.query("commit");
      const pasta = join(process.env.LOCALAPPDATA || ".", "ARVEX", "tokens"); mkdirSync(pasta, { recursive: true });
      writeFileSync(join(pasta, slug), t + "\n", { mode: 0o600 });
      console.log(`GRAVADO: token do ${slug} salvo em ${join(pasta, slug)} (não é mostrado).`);
    } else { await db.query("rollback"); console.log(`ensaio: o banco gerou um token para ${slug} e desfez. Nada salvo. Use --gravar.`); }
  } else {
    const ids = (await db.query("select id from public.funcionarios_ia_tokens where funcionario_id = $1 and revogado_em is null", [f.id])).rows;
    for (const x of ids) await db.query("select public.revogar_token_funcionario($1)", [x.id]);
    if (GRAVAR) { await db.query("commit"); console.log(`GRAVADO: ${ids.length} token(s) do ${slug} revogado(s).`); }
    else { await db.query("rollback"); console.log(`ensaio: revogaria ${ids.length} token(s) do ${slug}. Nada mudou. Use --gravar.`); }
  }
} catch (e) { await db.query("rollback").catch(() => {}); console.error("FALHOU: " + e.message); await db.end(); process.exit(1); }
await db.end();