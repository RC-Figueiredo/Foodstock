
const express = require("express");
const router = express.Router();

// Importa o middleware de autenticação
const autenticarToken = require("../autenticacao/autenticarToken");

// Importa as funções do controlador de produtos
const {
    listarProdutos,
    buscarProduto,
    cadastrarProduto,
    atualizarProduto,
    excluirProduto
} = require("../controladores/produtoController");

// Protege todas as rotas abaixo
router.use(autenticarToken);

// Listar todos os produtos do usuário
router.get("/", listarProdutos);

// Buscar um produto específico
router.get("/:id", buscarProduto);

// Cadastrar um novo produto
router.post("/", cadastrarProduto);

// Atualizar um produto
router.put("/:id", atualizarProduto);

// Excluir um produto
router.delete("/:id", excluirProduto);

module.exports = router;
