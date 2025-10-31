const { spawn } = require("child_process");
const path = require("path");
const Query = require("../model/query.model");

async function recommendPapers(req, res) {
	try {
		const { query, pub_type_filter = "Both", top_n = 5 } = req.body || {};
		if (!query || typeof query !== "string") {
			return res.status(400).json({ error: "query is required" });
		}

		const scriptPath = path.join(__dirname, "..", "recommender", "recommender_search.py");
		const python = spawn(process.env.PYTHON_PATH || "python", [scriptPath], {
			env: { ...process.env },
		});

		const payload = { query, pub_type_filter, top_n: Number(top_n) || 5 };
		python.stdin.write(JSON.stringify(payload));
		python.stdin.end();

		let stdout = "";
		let stderr = "";
		python.stdout.on("data", (d) => (stdout += d.toString()));
		python.stderr.on("data", (d) => (stderr += d.toString()));

		python.on("close", async (code) => {
			if (code !== 0) {
				console.error("Recommender error:", stderr || stdout);
				return res.status(500).json({ error: "recommender failed", details: stderr || stdout });
			}
			let results = [];
			try {
				results = JSON.parse(stdout || "[]");
			} catch (e) {
				return res.status(500).json({ error: "invalid recommender output" });
			}

			try {
				await Query.create({ text: query, results, category: pub_type_filter || null });
			} catch (_) {}

			return res.json({ results });
		});
	} catch (err) {
		return res.status(500).json({ error: "server error" });
	}
}

module.exports = { recommendPapers };


