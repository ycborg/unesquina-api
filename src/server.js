import express from "express";
import cors from "cors";
import { pool } from "./db.js";
import { validarEvento } from "./validacao.js";

const app = express();

// Porta: a hospedagem (Render, Docker, etc.) informa pela variável PORT
const PORT = Number(process.env.PORT) || 3000;

// Origens que podem chamar a API pelo navegador (separadas por vírgula).
// Ex.: CORS_ORIGIN=https://ycborg.github.io,http://localhost:5520
const origens = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

// Atrás de um proxy (Caddy/Render), o IP real do visitante vem no X-Forwarded-For
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
  cors({
    origin: origens.length ? origens : false,
    methods: ["GET", "POST"],
  })
);
app.use(express.json({ limit: "10kb" }));

// ---------- limite simples de cadastros por IP (evita spam no formulário público) ----------

const JANELA_MS = 10 * 60 * 1000;
const MAX_CADASTROS = 10;
const cadastrosPorIp = new Map();

function limitarCadastros(req, res, next) {
  const agora = Date.now();
  const registro = cadastrosPorIp.get(req.ip);
  if (!registro || agora - registro.inicio > JANELA_MS) {
    cadastrosPorIp.set(req.ip, { inicio: agora, total: 1 });
    return next();
  }
  if (registro.total >= MAX_CADASTROS) {
    return res.status(429).json({ erro: "Muitos cadastros seguidos. Tente de novo em alguns minutos." });
  }
  registro.total += 1;
  next();
}

setInterval(() => {
  const agora = Date.now();
  for (const [ip, r] of cadastrosPorIp) if (agora - r.inicio > JANELA_MS) cadastrosPorIp.delete(ip);
}, JANELA_MS).unref();

// ---------- rotas ----------

app.get("/", (req, res) => {
  res.json({ api: "CT Unesquina · Eventos", rotas: ["GET /health", "GET /eventos", "POST /eventos"] });
});

// Saúde da API e do banco (o front usa para mostrar "API online")
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", banco: "ok" });
  } catch {
    res.status(503).json({ status: "erro", banco: "indisponível" });
  }
});

// Lista os eventos em ordem de data (a coluna é texto "dd/mm/aaaa", então converte para ordenar)
app.get("/eventos", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, titulo, descricao, data_evento, local
         FROM eventos
        ORDER BY to_date(data_evento, 'DD/MM/YYYY'), id`
    );
    res.json(rows);
  } catch (erro) {
    next(erro);
  }
});

// Cadastra um evento
app.post("/eventos", limitarCadastros, async (req, res, next) => {
  const { dados, erros } = validarEvento(req.body);
  if (Object.keys(erros).length) {
    return res.status(400).json({ erro: "Dados inválidos.", campos: erros });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO eventos (titulo, descricao, data_evento, local)
       VALUES ($1, $2, $3, $4)
       RETURNING id, titulo, descricao, data_evento, local`,
      [dados.titulo, dados.descricao, dados.data_evento, dados.local]
    );
    res.status(201).json(rows[0]);
  } catch (erro) {
    next(erro);
  }
});

app.use((req, res) => res.status(404).json({ erro: "Rota não encontrada." }));

// Erros: JSON malformado vira 400; o resto vira 500 sem vazar detalhes do banco
app.use((erro, req, res, next) => {
  if (erro.type === "entity.parse.failed") return res.status(400).json({ erro: "JSON inválido." });
  if (erro.type === "entity.too.large") return res.status(413).json({ erro: "Requisição grande demais." });
  console.error(erro);
  res.status(500).json({ erro: "Erro interno no servidor." });
});

app.listen(PORT, () => {
  console.log(`API de eventos ouvindo na porta ${PORT}`);
  console.log(`CORS liberado para: ${origens.join(", ") || "(nenhuma origem)"}`);
});
