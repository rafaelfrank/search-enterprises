// Elementos da pagina
const form = document.getElementById("form-busca");
const categoriaSelect = document.getElementById("categoria");
const estadoSelect = document.getElementById("estado");
const municipioSelect = document.getElementById("municipio");
const botaoBuscar = document.getElementById("botao-buscar");
const aviso = document.getElementById("aviso");
const resultados = document.getElementById("resultados");
const resumo = document.getElementById("resumo");



// Evita que textos vindos da API quebrem o HTML
function escaparHTML(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function mostrarAviso(mensagem) {
    aviso.textContent = mensagem;
    aviso.hidden = !mensagem;
}


// Realiza a pesquisa de empresas
async function pesquisarEmpresas(evento) {
    if (evento) evento.preventDefault();

    const categoria = categoriaSelect.value;
    const estadoOpcao = estadoSelect.options[estadoSelect.selectedIndex];
    const estadoNome = estadoOpcao?.dataset.nome || estadoOpcao?.text;
    const municipio = municipioSelect.value;

    // Valida os campos e indica qual falta
    if (!categoria) {
        mostrarAviso("Escolha uma categoria para buscar.");
        categoriaSelect.focus();
        return;
    }
    if (!estadoSelect.value) {
        mostrarAviso("Escolha um estado.");
        estadoSelect.focus();
        return;
    }
    if (!municipio) {
        mostrarAviso("Escolha a cidade.");
        municipioSelect.focus();
        return;
    }

    mostrarAviso("");

    // Monta a consulta para o Google Places
    const consulta = `${categoria} em ${municipio}, ${estadoNome}`;

    mostrarCarregando();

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

        renderizarResultados(dados.empresas || [], { categoria, municipio });

    } catch (erro) {
        resumo.textContent = "";
        resultados.innerHTML = `
            <div class="vazio vazio--erro">
                <p class="vazio__titulo">A busca não foi concluída.</p>
                <p>${escaparHTML(erro.message)} Confira a conexão e tente buscar de novo.</p>
            </div>
        `;
    } finally {
        botaoBuscar.disabled = false;
        botaoBuscar.textContent = "Buscar empresas";
    }
}


// Linhas "fantasma" enquanto a busca acontece
function mostrarCarregando() {
    botaoBuscar.disabled = true;
    botaoBuscar.textContent = "Buscando…";
    resumo.textContent = "";

    const linha = `
        <li class="empresa">
            <div>
                <p class="empresa__nome">&nbsp;</p>
                <p class="empresa__endereco">&nbsp;</p>
            </div>
        </li>
    `;

    resultados.innerHTML = `
        <div class="carregando" aria-busy="true" aria-label="Buscando empresas">
            <ul class="lista">${linha.repeat(4)}</ul>
        </div>
    `;
}


// Desenha a lista com as empresas encontradas
function renderizarResultados(empresas, { categoria, municipio }) {
    const empresasEncontradas = empresas;
    const nomeCategoria = categoria.toLowerCase();

    if (empresasEncontradas.length === 0) {
        resumo.textContent = "";
        resultados.innerHTML = `
            <div class="vazio">
                <p class="vazio__titulo">Nenhuma empresa encontrada.</p>
                <p>A busca não encontrou empresas de ${escaparHTML(nomeCategoria)} em ${escaparHTML(municipio)}. Tente outra categoria ou outra cidade.</p>
            </div>
        `;
        return;
    }

    resumo.innerHTML = `<strong>${empresasEncontradas.length} ${empresasEncontradas.length === 1 ? "empresa" : "empresas"}</strong> de ${escaparHTML(nomeCategoria)} encontradas em ${escaparHTML(municipio)}.`;

    const itens = empresasEncontradas.map((empresa) => {
        const telefoneLink = empresa.telefone
            ? empresa.telefone.replace(/[^\d+]/g, "")
            : "";
        const mapa = empresa.placeId
            ? `https://www.google.com/maps/place/?q=place_id:${encodeURIComponent(empresa.placeId)}`
            : null;

        return `
            <li class="empresa">
                <h3 class="empresa__nome">${escaparHTML(empresa.nome)}</h3>
                <p class="empresa__endereco">${escaparHTML(empresa.endereco)}</p>
                <ul class="empresa__contatos">
                    <li>
                        ${empresa.site
                            ? `Site: <a href="${escaparHTML(empresa.site)}" target="_blank" rel="noopener noreferrer">Acessar site</a>`
                            : "Site: Não cadastrado"}
                    </li>
                    <li>
                        ${empresa.telefone
                            ? `<a href="tel:${escaparHTML(telefoneLink)}">${escaparHTML(empresa.telefone)}</a>`
                            : `<span class="empresa__sem-telefone">Telefone não informado</span>`}
                    </li>
                    ${mapa
                        ? `<li><a href="${mapa}" target="_blank" rel="noopener noreferrer">Ver no mapa</a></li>`
                        : ""}
                </ul>
            </li>
        `;
    });

    resultados.innerHTML = `<ul class="lista">${itens.join("")}</ul>`;
}


// Carrega os estados brasileiros
async function carregarEstados() {
    try {
        const resposta = await fetch("/api/localizacoes/estados");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar estados.");
        }

        const estados = await resposta.json();

        estadoSelect.innerHTML = "";

        estadoSelect.add(new Option("Selecione", ""));

        estados.sort((a, b) => a.nome.localeCompare(b.nome));

        estados.forEach((estado) => {
            const opcao = new Option(estado.nome, estado.id);
            opcao.dataset.nome = estado.nome;
            opcao.dataset.sigla = estado.sigla;
            estadoSelect.add(opcao);
        });

    } catch (erro) {
        console.error("Erro ao carregar estados:", erro);

        estadoSelect.innerHTML = "";
        estadoSelect.add(new Option("Indisponível", ""));
        mostrarAviso("Não foi possível carregar os estados. Recarregue a página para tentar de novo.");
    }
}


// Carrega os municipios do estado selecionado
async function carregarMunicipios() {
    const estadoId = estadoSelect.value;

    municipioSelect.innerHTML = "";
    mostrarAviso("");

    if (!estadoId) {
        municipioSelect.add(new Option("Escolha o estado", ""));
        municipioSelect.disabled = true;
        return;
    }

    municipioSelect.disabled = true;
    municipioSelect.add(new Option("Carregando…", ""));

    try {
        const resposta = await fetch(
            `/api/localizacoes/estados/${estadoId}/municipios`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao buscar municipios.");
        }

        const municipios = await resposta.json();

        municipioSelect.innerHTML = "";
        municipioSelect.add(new Option("Selecione", ""));

        municipios.sort((a, b) => a.nome.localeCompare(b.nome));

        municipios.forEach((municipio) => {
            municipioSelect.add(new Option(municipio.nome, municipio.nome));
        });

        municipioSelect.disabled = false;

    } catch (erro) {
        console.error("Erro ao carregar municipios:", erro);

        municipioSelect.innerHTML = "";
        municipioSelect.add(new Option("Indisponível", ""));
        mostrarAviso("Não foi possível carregar as cidades desse estado. Escolha o estado de novo.");
    }
}


// Eventos
estadoSelect.addEventListener("change", carregarMunicipios);
categoriaSelect.addEventListener("change", () => mostrarAviso(""));
municipioSelect.addEventListener("change", () => mostrarAviso(""));
form.addEventListener("submit", pesquisarEmpresas);


// Carrega os estados automaticamente ao abrir a pagina
carregarEstados();