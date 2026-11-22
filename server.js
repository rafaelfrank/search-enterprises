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


app.use("/api/empresas", searchRoutes); //rotas de pesquisa e localização do ibge

app.use("/api/localizacoes", locationRoutes); //rotas de pesquisa da empresa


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