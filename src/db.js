import pg from "pg";

// A conexão vem SEMPRE de variável de ambiente (nunca fixa no código).
// Ex.: DATABASE_URL=postgres://usuario:senha@host:5432/banco
if (!process.env.DATABASE_URL) {
  console.error("Faltou a variável de ambiente DATABASE_URL.");
  process.exit(1);
}

// BIGINT (o "id" da tabela) chega como texto por padrão; os ids aqui cabem com folga num número do JS
pg.types.setTypeParser(pg.types.builtins.INT8, (valor) => Number(valor));

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  // DATABASE_SSL=true para bancos gerenciados (Supabase, Neon...) que exigem SSL
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : false,
  max: 5,
});

pool.on("error", (erro) => console.error("Erro inesperado no pool do Postgres:", erro.message));
