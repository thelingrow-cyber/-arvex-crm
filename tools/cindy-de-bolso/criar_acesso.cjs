// Cria ou redefine o acesso (e-mail + senha) de alunas da Cindy de Bolso.
// Uso:  node tools/cindy-de-bolso/criar_acesso.cjs email1 [email2 ...]
//       node tools/cindy-de-bolso/criar_acesso.cjs email --senha MinhaSenha   (senha escolhida)
//       node tools/cindy-de-bolso/criar_acesso.cjs --aplicar-sql               (aplica setup-cdb-v2-senha.sql)
// Conexão: SUPABASE_DB_URL (env do processo ou do registro do Windows). A senha só aparece
// neste terminal; no banco fica o hash PBKDF2-SHA256 (mesmo formato que a Edge Function confere).
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { Client } = require("pg");

const ITER = 100000;

function dbUrl() {
  if (process.env.SUPABASE_DB_URL) return process.env.SUPABASE_DB_URL;
  try {
    return execSync(
      "powershell -NoProfile -Command \"[Environment]::GetEnvironmentVariable('SUPABASE_DB_URL','User')\"",
    ).toString().trim();
  } catch (_) { return ""; }
}

function gerarSenha() {
  // fácil de ditar: sem 0/O/1/l/I
  const letras = "abcdefghjkmnpqrstuvwxyz", nums = "23456789";
  const pega = (s, n) => Array.from(crypto.randomBytes(n), (b) => s[b % s.length]).join("");
  return `otica-${pega(letras, 4)}${pega(nums, 3)}`;
}

function hashSenha(senha) {
  const sal = crypto.randomBytes(16);
  const h = crypto.pbkdf2Sync(senha, sal, ITER, 32, "sha256");
  return `pbkdf2$${ITER}$${sal.toString("base64")}$${h.toString("base64")}`;
}

(async () => {
  const args = process.argv.slice(2);
  const url = dbUrl();
  if (!url) { console.error("SUPABASE_DB_URL não encontrado."); process.exit(1); }
  const db = new Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
  await db.connect();
  try {
    if (args.includes("--aplicar-sql")) {
      await db.query(fs.readFileSync(path.join(__dirname, "setup-cdb-v2-senha.sql"), "utf8"));
      console.log("SQL v2 aplicado.");
      return;
    }
    const i = args.indexOf("--senha");
    const senhaFixa = i >= 0 ? args[i + 1] : null;
    const emails = args.filter((a, k) => !a.startsWith("--") && !(i >= 0 && k === i + 1))
      .map((e) => e.trim().toLowerCase()).filter((e) => e.includes("@"));
    if (!emails.length) { console.error("Informe pelo menos um e-mail."); process.exit(1); }
    if (senhaFixa && senhaFixa.length < 6) { console.error("Senha com menos de 6 caracteres."); process.exit(1); }
    console.log("E-MAIL\tSENHA");
    for (const email of emails) {
      const senha = senhaFixa || gerarSenha();
      await db.query(
        `insert into public.cdb_alunas(email, origem, ativo, senha_hash) values ($1, 'manual', true, $2)
         on conflict (email) do update set ativo = true, senha_hash = excluded.senha_hash`,
        [email, hashSenha(senha)],
      );
      await db.query("delete from public.cdb_sessoes where email = $1", [email]); // derruba sessões antigas
      console.log(`${email}\t${senha}`);
    }
  } finally {
    await db.end();
  }
})().catch((e) => { console.error("Erro:", e.message); process.exit(1); });
