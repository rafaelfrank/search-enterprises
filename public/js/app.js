
// Realiza a pesquisa de empresas
async function pesquisarEmpresas() {
    const categoria = document.getElementById("categoria").value;
    const estadoSelect = document.getElementById("estado");
    const municipioSelect = document.getElementById("municipio");

    const estado = estadoSelect.options[estadoSelect.selectedIndex]?.text;
    const municipio = municipioSelect.value;

    const resultados = document.getElementById("resultados");

    if (!categoria || !estadoSelect.value || !municipio) {
        alert("Selecione uma categoria, um estado e um municipio.");
        return;
    }

    // Monta a consulta para o Google Places
    const consulta = `${categoria} em ${municipio}, ${estadoSelect.options[estadoSelect.selectedIndex].text}`;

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
                <p>Telefone: ${empresa.telefone || "Nao informado"}</p>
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


// Carrega os estados brasileiros
async function carregarEstados() {
    const estadoSelect = document.getElementById("estado");

    try {
        const resposta = await fetch("/api/localizacoes/estados");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar estados.");
        }

        const estados = await resposta.json();

        estadoSelect.innerHTML = "";

        estadoSelect.add(
            new Option("Selecione um estado", "")
        );

        estados.sort((a, b) => a.nome.localeCompare(b.nome));

        estados.forEach((estado) => {
            estadoSelect.add(
                new Option(
                    `${estado.nome} (${estado.sigla})`,
                    estado.id
                )
            );
        });

    } catch (erro) {
        console.error("Erro ao carregar estados:", erro);

        estadoSelect.innerHTML = "";

        estadoSelect.add(
            new Option("Erro ao carregar estados", "")
        );
    }
}


// Carrega os municipios do estado selecionado
async function carregarMunicipios() {
    const estadoSelect = document.getElementById("estado");
    const municipioSelect = document.getElementById("municipio");

    const estadoId = estadoSelect.value;

    municipioSelect.innerHTML = "";

    if (!estadoId) {
        municipioSelect.add(
            new Option("Selecione primeiro um estado", "")
        );

        municipioSelect.disabled = true;
        return;
    }

    municipioSelect.disabled = true;

    municipioSelect.add(
        new Option("Carregando municipios...", "")
    );

    try {
        const resposta = await fetch(
            `/api/localizacoes/estados/${estadoId}/municipios`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao buscar municipios.");
        }

        const municipios = await resposta.json();

        municipioSelect.innerHTML = "";

        municipioSelect.add(
            new Option("Selecione um municipio", "")
        );

        municipios.sort((a, b) => a.nome.localeCompare(b.nome));

        municipios.forEach((municipio) => {
            municipioSelect.add(
                new Option(municipio.nome, municipio.nome)
            );
        });

        municipioSelect.disabled = false;

    } catch (erro) {
        console.error("Erro ao carregar municipios:", erro);

        municipioSelect.innerHTML = "";

        municipioSelect.add(
            new Option("Erro ao carregar municipios", "")
        );
    }
}


// Detecta quando o usuario seleciona um estado
document.getElementById("estado").addEventListener(
    "change",
    carregarMunicipios
);


// Carrega os estados automaticamente ao abrir a pagina
carregarEstados();
