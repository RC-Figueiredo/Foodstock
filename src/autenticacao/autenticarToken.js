
const jwt = require("jsonwebtoken");

function autenticarToken(req, res, next) {
    const authHeader = req.headers.authorization;

    // Verifica se o token foi enviado
    if (!authHeader) {
        return res.status(401).json({
            mensagem: "Token de autenticação não informado."
        });
    }

    // Extrai o token do cabeçalho Authorization
    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            mensagem: "Formato de token inválido."
        });
    }

    try {
        // Verifica se o token é válido
        const usuario = jwt.verify(token, process.env.JWT_SECRET);

        // Disponibiliza os dados do usuário para as próximas funções
        req.usuario = usuario;

        next();

    } catch (erro) {
        return res.status(403).json({
            mensagem: "Token inválido ou expirado."
        });
    }
}

module.exports = autenticarToken;
