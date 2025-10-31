const express = require("express");
const { listRecent } = require("../controller/recent.controller");

const router = express.Router();

router.get("/recent", listRecent);

module.exports = router;


