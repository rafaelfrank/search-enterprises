
const { pesquisarEmpresas } = require("../services/googlePlacesService");

async function pesquisar(req, res) {
    const { consulta } = req.body;

    // Verifica se a consulta foi informada
    if (!consulta || typeof consulta !== "string") {
        return res.status(400).json({
            erro: "Informe o segmento e a localizacao da pesquisa."
        });
    }

    try {
        // consulta o google places
        const lugares = await pesquisarEmpresas(consulta.trim());

        // Organiza os resultados
        const empresas = lugares.map((lugar) => ({
            placeId: lugar.id,
            nome: lugar.displayName?.text || "Nome nao informado",
            endereco: lugar.formattedAddress || "Endereco nao informado",
            telefone: lugar.nationalPhoneNumber || null,
            site: lugar.websiteUri || null,
            classificacao: lugar.websiteUri
                ? "Com site"
                : "Sem site cadastrado"
        }));

        return res.json({
            consulta,
            total: empresas.length,
            empresas
        });

    } catch (erro) {
        console.error("Erro na pesquisa:", erro.message);

        return res.status(502).json({
            erro: "Nao foi possivel consultar o Google Places."
        });
    }
}

module.exports = { pesquisar };
