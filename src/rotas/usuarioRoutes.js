const express = require("express");
const router = express.Router();

// Importa as funções do controlador de usuários
const {
    cadastrarUsuario,
    realizarLogin
} = require("../controladores/usuarioController");

// Rota para cadastrar usuário
router.post("/cadastro", cadastrarUsuario);

// Rota para realizar login
router.post("/login", realizarLogin);

module.exports = router;