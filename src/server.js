
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./database");

// Importação das rotas
const usuarioRoutes = require("./rotas/usuarioRoutes");
const produtoRoutes = require("./rotas/produtoRoutes");

// Inicialização do Express
const app = express();

// Configurações
app.use(cors());
app.use(express.json());

// Rota inicial
app.get("/", (req, res) => {
    res.json({
        mensagem: "FoodStock API está funcionando!"
    });
});

// Verificar conexão com o banco de dados
app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        return res.status(200).json({
            mensagem: "API e banco de dados conectados!"
        });

    } catch (erro) {
        console.error("Erro ao conectar com o banco:", erro);

        return res.status(500).json({
            mensagem: "Erro na conexão com o banco de dados."
        });
    }
});

// Registrar as rotas
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/produtos", produtoRoutes);

// Tratamento de rotas inexistentes
app.use((req, res) => {
    res.status(404).json({
        mensagem: "Rota não encontrada."
    });
});

// Inicialização do servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`FoodStock API rodando na porta ${PORT}`);
});
