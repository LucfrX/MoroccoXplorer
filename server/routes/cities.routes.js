const express = require("express");
const { getRandomCity } = require("../controllers/citiesController");

const router = express.Router();

router.get("/random", getRandomCity);

module.exports = router;
