const express = require("express");
const { recommendPapers } = require("../controller/recommend.controller");

const router = express.Router();

router.post("/recommend", recommendPapers);

module.exports = router;


