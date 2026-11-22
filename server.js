const express = require("express"); // importa o express
const dotenv = require("dotenv"); // carrega as config do .env
const searchRoutes = require("./src/routes/searchRoutes");
const locationRoutes = require("./src/routes/locationRoutes");

// carrega variaveis de ambiente
dotenv.config();

// inicia o express
const app = express();

// funcao para receber dados em json
app.use(express.json());

// funcao para buscar as cidades e estados
app.use("/api/localizacoes", locationRoutes);

// funcao para realizar a pesquisa e registrar
app.use("/api/empresas", searchRoutes);

// disponibiliza os arquivos da interface
app.use(express.static("public"));

// rota para verificar o servidor
app.get("/api/status", (req, res) => {
    res.json({
        projeto: "Search Enterprises",
        status: "online",
        mensagem: "Servidor funcionando!"
    });
});

// porta do servidor
const PORT = process.env.PORT || 3000;

// inicia o servidor
app.listen(PORT, () => {
    console.log(`Search Enterprises rodando na porta ${PORT}`);
});