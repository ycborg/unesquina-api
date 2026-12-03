#!/bin/sh
# Cria o usuário que a API usa: só pode LER e INSERIR eventos (não apaga, não altera, não é superusuário).
# A senha vem da variável APP_DB_PASSWORD do .env (nunca fica no código).
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v senha="$APP_DB_PASSWORD" <<'SQL'
CREATE ROLE eventos_api LOGIN PASSWORD :'senha';
GRANT CONNECT ON DATABASE eventos TO eventos_api;
GRANT USAGE ON SCHEMA public TO eventos_api;
GRANT SELECT, INSERT ON eventos TO eventos_api;
SQL
