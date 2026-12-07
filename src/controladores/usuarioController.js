
const pool = require("../database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// CADASTRAR USUÁRIO
async function cadastrarUsuario(req, res) {
    try {
        const { nome, email, senha } = req.body;

        // Verifica os campos obrigatórios
        if (!nome || !email || !senha) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos."
            });
        }

        if (senha.length < 6) {
            return res.status(400).json({
                mensagem: "A senha precisa ter pelo menos 6 caracteres."
            });
        }

        const emailFormatado = email.trim().toLowerCase();

        // Criptografa a senha
        const senhaCriptografada = await bcrypt.hash(senha, 10);

        // Insere o usuário no banco
        const resultado = await pool.query(
            `INSERT INTO usuarios (nome, email, senha)
             VALUES ($1, $2, $3)
             RETURNING id, nome, email`,
            [nome.trim(), emailFormatado, senhaCriptografada]
        );

        return res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            usuario: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao cadastrar usuário:", erro);

        if (erro.code === "23505") {
            return res.status(409).json({
                mensagem: "Este e-mail já está cadastrado."
            });
        }

        return res.status(500).json({
            mensagem: "Erro interno ao cadastrar usuário."
        });
    }
}


// REALIZAR LOGIN
async function realizarLogin(req, res) {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                mensagem: "Informe o e-mail e a senha."
            });
        }

        // Procura o usuário pelo e-mail
        const resultado = await pool.query(
            "SELECT * FROM usuarios WHERE email = $1",
            [email.trim().toLowerCase()]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({
                mensagem: "E-mail ou senha incorretos."
            });
        }

        const usuario = resultado.rows[0];

        // Compara a senha informada com a senha criptografada
        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                mensagem: "E-mail ou senha incorretos."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET não configurado.");
        }

        // Gera o token de autenticação
        const token = jwt.sign(
            {
                id: usuario.id,
                email: usuario.email
            },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        return res.status(200).json({
            mensagem: "Login realizado com sucesso!",
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            }
        });

    } catch (erro) {
        console.error("Erro ao realizar login:", erro);

        return res.status(500).json({
            mensagem: "Erro interno ao realizar login."
        });
    }
}


module.exports = {
    cadastrarUsuario,
    realizarLogin
};
