const Query = require("../model/query.model");

async function listRecent(req, res) {
	try {
		const userId = req.userId || req.query.userId || "guest";
		const items = await Query.find({}).sort({ createdAt: -1 }).limit(5);
		return res.json({ items });
	} catch (e) {
		return res.status(500).json({ error: "failed to list recent" });
	}
}

module.exports = { listRecent };


