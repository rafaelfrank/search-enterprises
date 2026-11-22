
const {
    buscarEstados,
    buscarMunicipios
} = require("../services/ibgeService");

// Retorna todos os estados brasileiros
async function listarEstados(req, res) {
    try {
        const estados = await buscarEstados();

        return res.json(estados);

    } catch (erro) {
        console.error("Erro ao buscar estados:", erro.message);

        return res.status(502).json({
            erro: "Nao foi possivel consultar os estados."
        });
    }
}

// Retorna os municipios de um estado
async function listarMunicipios(req, res) {
    const { estadoId } = req.params;

    try {
        const municipios = await buscarMunicipios(estadoId);

        return res.json(municipios);

    } catch (erro) {
        console.error("Erro ao buscar municipios:", erro.message);

        return res.status(502).json({
            erro: "Nao foi possivel consultar os municipios."
        });
    }
}

module.exports = {
    listarEstados,
    listarMunicipios
};
