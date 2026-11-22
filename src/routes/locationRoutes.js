
const express = require("express");

const router = express.Router();

const {
    listarEstados,
    listarMunicipios
} = require("../controllers/locationController");

// Rota para listar estados
router.get("/estados", listarEstados);

// Rota para listar municipios de um estado
router.get("/estados/:estadoId/municipios", listarMunicipios);

module.exports = router;
