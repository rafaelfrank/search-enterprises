
async function pesquisarEmpresas() {
    const categoria = document.getElementById("categoria").value.trim();
    const localizacao = document.getElementById("localizacao").value.trim();

    const resultados = document.getElementById("resultados");

    if (!categoria || !localizacao) {
        alert("Preencha a categoria e a localizacao.");
        return;
    }

    // Monta a consulta para o Google Places
    const consulta = `${categoria} em ${localizacao}`;

    resultados.innerHTML = "Pesquisando empresas...";

    try {
        const resposta = await fetch("/api/empresas/pesquisar", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ consulta })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro na pesquisa.");
        }

        resultados.innerHTML = "";

        if (dados.empresas.length === 0) {
            resultados.textContent = "Nenhuma empresa encontrada.";
            return;
        }

        dados.empresas.forEach((empresa) => {
            const card = document.createElement("div");

            card.innerHTML = `
                <h3>${empresa.nome}</h3>
                <p>${empresa.endereco}</p>
                <p>${empresa.classificacao}</p>
                <p>
                    ${empresa.site
                        ? `<a href="${empresa.site}" target="_blank">Acessar site</a>`
                        : "Site nao informado"}
                </p>
            `;

            resultados.appendChild(card);
        });

    } catch (erro) {
        resultados.textContent = erro.message;
    }
}
