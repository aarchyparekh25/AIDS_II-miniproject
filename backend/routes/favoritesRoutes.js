const express = require("express");
const { listFavorites, saveFavorite, removeFavorite } = require("../controller/favorites.controller");

const router = express.Router();

router.get("/favorites", listFavorites);
router.post("/favorites", saveFavorite);
router.delete("/favorites/:id", removeFavorite);

module.exports = router;


