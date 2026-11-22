
const IBGE_URL = "https://servicodados.ibge.gov.br/api/v1/localidades";

// Consulta todos os estados brasileiros
async function buscarEstados() {
    const resposta = await fetch(`${IBGE_URL}/estados`);

    if (!resposta.ok) {
        throw new Error("Erro ao consultar os estados no IBGE.");
    }

    return await resposta.json();
}

// Consulta os municipios de um estado especifico
async function buscarMunicipios(estadoId) {
    const resposta = await fetch(
        `${IBGE_URL}/estados/${estadoId}/municipios`
    );

    if (!resposta.ok) {
        throw new Error("Erro ao consultar os municipios no IBGE.");
    }

    return await resposta.json();
}

module.exports = {
    buscarEstados,
    buscarMunicipios
};
