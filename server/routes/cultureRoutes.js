const express = require("express");
const { getCulture } = require("../controllers/cultureController");

const router = express.Router();

router.get("/", getCulture);

module.exports = router;
