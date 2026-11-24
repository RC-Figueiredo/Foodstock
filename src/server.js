const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Dados temporários para testes
let produtos = [
  {
    id: 1,
    nome: "Leite",
    categoria: "Laticínios",
    quantidade: 2,
    validade: "2026-11-28"
  },
  {
    id: 2,
    nome: "Arroz",
    categoria: "Grãos",
    quantidade: 5,
    validade: "2027-05-10"
  },
  {
    id: 3,
    nome: "Queijo",
    categoria: "Laticínios",
    quantidade: 1,
    validade: "2026-11-25"
  }
];

let proximoId = 4;

// Rota inicial
app.get("/", (req, res) => {
  res.json({
    mensagem: "API FoodStock funcionando!",
    versao: "1.0.0"
  });
});

// Listar todos os produtos
app.get("/api/produtos", (req, res) => {
  res.json(produtos);
});

// Buscar produto pelo ID
app.get("/api/produtos/:id", (req, res) => {
  const produto = produtos.find(
    p => p.id === Number(req.params.id)
  );

  if (!produto) {
    return res.status(404).json({
      erro: "Produto não encontrado."
    });
  }

  res.json(produto);
});

// Cadastrar produto
app.post("/api/produtos", (req, res) => {
  const { nome, categoria, quantidade, validade } = req.body;

  if (
    !nome ||
    !categoria ||
    quantidade === undefined ||
    !validade
  ) {
    return res.status(400).json({
      erro: "Preencha todos os campos."
    });
  }

  if (
    !Number.isInteger(Number(quantidade)) ||
    Number(quantidade) < 1
  ) {
    return res.status(400).json({
      erro: "A quantidade deve ser um número inteiro positivo."
    });
  }

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(validade) ||
    !Number.isFinite(Date.parse(validade + "T00:00:00")) ||
    new Date(validade + "T00:00:00").toISOString().slice(0, 10) !== validade
  ) {
    return res.status(400).json({
      erro: "Informe uma data de validade válida (AAAA-MM-DD)."
    });
  }

  const novoProduto = {
    id: proximoId++,
    nome: nome.trim(),
    categoria: categoria.trim(),
    quantidade: Number(quantidade),
    validade
  };

  produtos.push(novoProduto);

  res.status(201).json({
    mensagem: "Produto cadastrado com sucesso!",
    produto: novoProduto
  });
});

// Atualizar produto
app.put("/api/produtos/:id", (req, res) => {
  const id = Number(req.params.id);

  const indice = produtos.findIndex(p => p.id === id);

  if (indice === -1) {
    return res.status(404).json({
      erro: "Produto não encontrado."
    });
  }

  const { nome, categoria, quantidade, validade } = req.body;

  if (!nome || !categoria || !validade ||
      !Number.isInteger(Number(quantidade)) ||
      Number(quantidade) < 1 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(validade) ||
      !Number.isFinite(Date.parse(validade + "T00:00:00")) ||
      new Date(validade + "T00:00:00").toISOString().slice(0, 10) !== validade) {
    return res.status(400).json({
      erro: "Dados inválidos. Verifique os campos."
    });
  }

  produtos[indice] = {
    id,
    nome: nome.trim(),
    categoria: categoria.trim(),
    quantidade: Number(quantidade),
    validade
  };

  res.json({
    mensagem: "Produto atualizado com sucesso!",
    produto: produtos[indice]
  });
});

// Excluir produto
app.delete("/api/produtos/:id", (req, res) => {
  const id = Number(req.params.id);

  const existe = produtos.some(p => p.id === id);

  if (!existe) {
    return res.status(404).json({
      erro: "Produto não encontrado."
    });
  }

  produtos = produtos.filter(p => p.id !== id);

  res.json({
    mensagem: "Produto excluído com sucesso!"
  });
});

// Iniciar servidor
app.listen(PORT, "0.0.0.0", () => {
  console.log(`FoodStock API rodando na porta ${PORT}`);
});