
const pool = require("../database");

// LISTAR PRODUTOS DO USUÁRIO
async function listarProdutos(req, res) {
    try {
        const resultado = await pool.query(
            `SELECT * FROM produtos
             WHERE usuario_id = $1
             ORDER BY id DESC`,
            [req.usuario.id]
        );

        return res.status(200).json(resultado.rows);

    } catch (erro) {
        console.error("Erro ao listar produtos:", erro);

        return res.status(500).json({
            mensagem: "Erro ao consultar produtos."
        });
    }
}


// BUSCAR UM PRODUTO ESPECÍFICO
async function buscarProduto(req, res) {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            `SELECT * FROM produtos
             WHERE id = $1 AND usuario_id = $2`,
            [id, req.usuario.id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        return res.status(200).json(resultado.rows[0]);

    } catch (erro) {
        console.error("Erro ao buscar produto:", erro);

        return res.status(500).json({
            mensagem: "Erro ao consultar produto."
        });
    }
}


// CADASTRAR PRODUTO
async function cadastrarProduto(req, res) {
    try {
        const { nome, categoria, quantidade, validade } = req.body;

        if (!nome || !categoria || quantidade === undefined || !validade) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos do produto."
            });
        }

        if (!Number.isInteger(Number(quantidade)) || Number(quantidade) < 0) {
            return res.status(400).json({
                mensagem: "A quantidade deve ser um número inteiro não negativo."
            });
        }

        const resultado = await pool.query(
            `INSERT INTO produtos
             (nome, categoria, quantidade, validade, usuario_id)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                nome.trim(),
                categoria.trim(),
                Number(quantidade),
                validade,
                req.usuario.id
            ]
        );

        return res.status(201).json({
            mensagem: "Produto cadastrado com sucesso!",
            produto: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao cadastrar produto:", erro);

        return res.status(500).json({
            mensagem: "Erro ao cadastrar produto."
        });
    }
}


// ATUALIZAR PRODUTO
async function atualizarProduto(req, res) {
    try {
        const { id } = req.params;
        const { nome, categoria, quantidade, validade } = req.body;

        if (!nome || !categoria || quantidade === undefined || !validade) {
            return res.status(400).json({
                mensagem: "Preencha todos os campos do produto."
            });
        }

        if (!Number.isInteger(Number(quantidade)) || Number(quantidade) < 0) {
            return res.status(400).json({
                mensagem: "A quantidade deve ser um número inteiro não negativo."
            });
        }

        const resultado = await pool.query(
            `UPDATE produtos
             SET nome = $1,
                 categoria = $2,
                 quantidade = $3,
                 validade = $4
             WHERE id = $5 AND usuario_id = $6
             RETURNING *`,
            [
                nome.trim(),
                categoria.trim(),
                Number(quantidade),
                validade,
                id,
                req.usuario.id
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Produto atualizado com sucesso!",
            produto: resultado.rows[0]
        });

    } catch (erro) {
        console.error("Erro ao atualizar produto:", erro);

        return res.status(500).json({
            mensagem: "Erro ao atualizar produto."
        });
    }
}


// EXCLUIR PRODUTO
async function excluirProduto(req, res) {
    try {
        const { id } = req.params;

        const resultado = await pool.query(
            `DELETE FROM produtos
             WHERE id = $1 AND usuario_id = $2
             RETURNING *`,
            [id, req.usuario.id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensagem: "Produto não encontrado."
            });
        }

        return res.status(200).json({
            mensagem: "Produto excluído com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao excluir produto:", erro);

        return res.status(500).json({
            mensagem: "Erro ao excluir produto."
        });
    }
}


module.exports = {
    listarProdutos,
    buscarProduto,
    cadastrarProduto,
    atualizarProduto,
    excluirProduto
};
