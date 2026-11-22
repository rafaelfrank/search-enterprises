
const express = require("express");

const router = express.Router();

const { pesquisar } = require("../controllers/searchController");

// Rota para pesquisar empresas
router.post("/pesquisar", pesquisar);

module.exports = router;
