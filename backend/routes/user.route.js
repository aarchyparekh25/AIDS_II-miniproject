const express = require("express");
const router = express.Router();

router.get("/recent", (req, res) => {
	res.json({ items: [] });
});

module.exports = router;


