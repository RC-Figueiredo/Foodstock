
 // VALIDAR E-MAIL
function validarEmail(email) {
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return formatoEmail.test(email);
}


// VALIDAR DATA
function validarData(data) {
    // Verifica o formato YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        return false;
    }

    const [ano, mes, dia] = data.split("-").map(Number);

    // Cria uma data utilizando os valores informados
    const dataConvertida = new Date(Date.UTC(ano, mes - 1, dia));

    // Compara os valores para evitar datas inexistentes
    return (
        dataConvertida.getUTCFullYear() === ano &&
        dataConvertida.getUTCMonth() === mes - 1 &&
        dataConvertida.getUTCDate() === dia
    );
}


// VALIDAR ID
function validarId(id) {
    const numero = Number(id);

    return Number.isInteger(numero) && numero > 0;
}


// EXPORTAR AS FUNÇÕES
module.exports = {
    validarEmail,
    validarData,
    validarId
};
