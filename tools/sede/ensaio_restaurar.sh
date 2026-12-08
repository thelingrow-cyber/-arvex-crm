#!/usr/bin/env bash
# SA-8 · 6.1 — restaura o projeto de ensaio (arvex-crm-ensaio) a partir de um pg_dump da produção, para ensaiar a migração
# da Cindy com volta [CRIT-2, NFR-5]. O dump tem DADO PESSOAL de leads: fica fora do repositório e só roda com OK do Vitor.
#
# Uso:  bash tools/sede/ensaio_restaurar.sh --conferir     (só confere ferramentas, variáveis e destino; não copia nada)
#       bash tools/sede/ensaio_restaurar.sh --restaurar    (copia a produção para o ensaio; pede confirmação digitada)
# Precisa: pg_dump e psql 17+, SUPABASE_DB_URL (produção) e SUPABASE_ENSAIO_DB_URL (ensaio; endereço completo).
set -euo pipefail
PRODUCAO_REF="sgeoikzyahhdrncesbpn"
PASTA="${LOCALAPPDATA:-$HOME}/ARVEX/dumps"
modo="${1:---conferir}"

falha() { echo "FALHOU: $*" >&2; exit 1; }
command -v pg_dump >/dev/null || falha "pg_dump não instalado"
command -v psql >/dev/null || falha "psql não instalado"
[ -n "${SUPABASE_DB_URL:-}" ] || falha "falta SUPABASE_DB_URL (produção)"
[ -n "${SUPABASE_ENSAIO_DB_URL:-}" ] || falha "falta SUPABASE_ENSAIO_DB_URL (ensaio)"
case "$SUPABASE_ENSAIO_DB_URL" in *"$PRODUCAO_REF"*) falha "o destino é a PRODUÇÃO: recusado";; esac
case "$SUPABASE_DB_URL" in *"$PRODUCAO_REF"*) ;; *) falha "a origem não é a produção do arvex-crm";; esac
echo "ok     ferramentas: $(pg_dump --version | head -1)"
echo "ok     origem = produção, destino = ensaio (não é a produção)"
echo "ok     pasta do dump (fora do repositório): $PASTA"
[ "$modo" = "--conferir" ] && { echo "conferido: nada foi copiado."; exit 0; }
[ "$modo" = "--restaurar" ] || falha "use --conferir ou --restaurar"

read -r -p "Copiar a produção (com dados pessoais) para o ensaio? Digite RESTAURAR: " ok
[ "$ok" = "RESTAURAR" ] || falha "cancelado"
mkdir -p "$PASTA"; arq="$PASTA/producao-$(date +%Y%m%d-%H%M%S).dump"
pg_dump "$SUPABASE_DB_URL" --schema=public --no-owner --no-privileges -Fc -f "$arq"
echo "ok     dump salvo em $arq"
psql "$SUPABASE_ENSAIO_DB_URL" -v ON_ERROR_STOP=1 -c "drop schema public cascade; create schema public; grant usage on schema public to anon, authenticated, service_role;"
pg_restore --no-owner --no-privileges -d "$SUPABASE_ENSAIO_DB_URL" "$arq"
echo "ok     ensaio restaurado. Rode os testes: node supabase/tests/_local/rodar-ensaio.mjs"