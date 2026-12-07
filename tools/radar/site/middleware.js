// Senha do painel (story docs/stories/painel-sistema-conteudo.story.md, AC6).
// Vercel Routing Middleware (convenção de arquivo: middleware.js na raiz do projeto, runtime Node.js padrão).
// Sem `config.matcher`, roda em TODA requisição: index.html, data.json, painel.json, roteiros.json, robots.txt…
// A senha vive só na variável de ambiente PAINEL_SENHA do projeto radar-vs na Vercel (nunca no repo).
// Fail closed: sem a variável, ninguém entra (503).
// Usuário: qualquer um (sugestão: "vitor"); só a senha é conferida.

const REALM = 'Basic realm="Painel do Vitor", charset="UTF-8"';

function negar(status, texto, comDesafio) {
  const headers = { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' };
  if (comDesafio) headers['www-authenticate'] = REALM;
  return new Response(texto, { status, headers });
}

// comparação em tempo constante (não vaza o tamanho do prefixo certo)
function iguais(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let dif = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) dif |= (x[i] || 0) ^ (y[i] || 0);
  return dif === 0;
}

function senhaEnviada(request) {
  const auth = request.headers.get('authorization') || '';
  const [tipo, valor] = auth.split(' ');
  if (!valor || (tipo || '').toLowerCase() !== 'basic') return null;
  try {
    const bin = atob(valor);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const texto = new TextDecoder().decode(bytes); // aceita senha com acento
    const i = texto.indexOf(':');
    return i < 0 ? null : texto.slice(i + 1);
  } catch {
    return null;
  }
}

export default function middleware(request) {
  const senha = process.env.PAINEL_SENHA;
  if (!senha) return negar(503, 'Painel fechado: senha não configurada.', false);
  const enviada = senhaEnviada(request);
  if (enviada === null || !iguais(enviada, senha)) return negar(401, 'Senha necessária.', true);
  // sem retorno = a requisição segue para o arquivo estático
}
