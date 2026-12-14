const $ = id => document.getElementById(id);
const pedir = m => chrome.runtime.sendMessage(m).then(r => { if (!r?.ok) throw new Error(r?.erro || "Não respondeu. Tente de novo."); return r.d; });
async function mostrar() {
  const eu = await pedir({ t: "eu" }).catch(() => null);
  $("f").hidden = !!eu; $("dentro").hidden = !eu; if (eu) $("nome").textContent = eu.nome;
  const { nova } = await chrome.storage.local.get("nova");
  $("nova").hidden = !nova; if (nova) $("nova").textContent = `Saiu a versão ${nova}. Baixe na Sede, em Calls.`;
}
$("f").addEventListener("submit", async e => {
  e.preventDefault(); const b = e.target.querySelector("button"); b.disabled = true; $("erro").textContent = "";
  try { await pedir({ t: "entrar", email: $("email").value.trim(), senha: $("senha").value }); $("senha").value = ""; await mostrar(); } catch (x) { $("erro").textContent = x.message; }
  b.disabled = false;
});
$("sair").addEventListener("click", () => pedir({ t: "sair" }).then(mostrar));
$("sede").addEventListener("click", () => pedir({ t: "abrirSede" }));
mostrar();
