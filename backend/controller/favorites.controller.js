const Favorite = require("../model/favorite.model");

async function listFavorites(req, res) {
	try {
		const userId = req.userId || req.query.userId || "guest";
		const items = await Favorite.find({ userId }).sort({ createdAt: -1 }).limit(100);
		return res.json({ items });
	} catch (e) {
		return res.status(500).json({ error: "failed to list favorites" });
	}
}

async function saveFavorite(req, res) {
	try {
		const userId = req.userId || req.body.userId || "guest";
		const { title, abstract, doi } = req.body || {};
		if (!title || !doi) return res.status(400).json({ error: "title and doi required" });
		const fav = await Favorite.create({ userId, title, abstract: abstract || "", doi });
		return res.status(201).json({ item: fav });
	} catch (e) {
		return res.status(500).json({ error: "failed to save favorite" });
	}
}

async function removeFavorite(req, res) {
	try {
		const userId = req.userId || req.query.userId || "guest";
		const { id } = req.params;
		await Favorite.deleteOne({ _id: id, userId });
		return res.json({ ok: true });
	} catch (e) {
		return res.status(500).json({ error: "failed to remove favorite" });
	}
}

module.exports = { listFavorites, saveFavorite, removeFavorite };


