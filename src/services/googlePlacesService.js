
const GOOGLE_PLACES_URL =
    "https://places.googleapis.com/v1/places:searchText";

async function pesquisarEmpresas(textQuery) {
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;

    if (!apiKey) {
        throw new Error("Chave da Google Places API nao configurada.");
    }

    //requisição HTTP POST para a api do google e aguarda a resposta
    const resposta = await fetch(GOOGLE_PLACES_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": apiKey,
            "X-Goog-FieldMask": [
                "places.id",
                "places.displayName",
                "places.formattedAddress",
                "places.websiteUri",
                "places.nationalPhoneNumber"
            ].join(",")
        },
        body: JSON.stringify({
            textQuery: textQuery,
            languageCode: "pt-BR",
            regionCode: "BR",
            pageSize: 10
        })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(
            dados.error?.message || "Erro ao consultar Google Places."
        );
    }

    return dados.places || [];
}

module.exports = { pesquisarEmpresas };