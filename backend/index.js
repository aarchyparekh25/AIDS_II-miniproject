const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// Load env from backend/.env (same directory)
dotenv.config({ path: path.join(__dirname, ".env") });

const { connectDB } = require("./config/db");
const { spawn } = require("child_process");

const app = express();

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
	return res.json({ status: "ok" });
});

// Routes (to be implemented)
app.use("/api", require("./routes/user.route"));
app.use("/api", require("./routes/recommendRoutes"));
app.use("/api", require("./routes/favoritesRoutes"));
app.use("/api", require("./routes/recentRoutes"));

const PORT = process.env.PORT || 5000;

connectDB()
	.then(() => {
		app.listen(PORT, () => {
			console.log(`Server running on port ${PORT}`);
			// Optional: prewarm SBERT model and embedding cache for faster first request
			if ((process.env.PREWARM || "false").toLowerCase() === "true") {
				try {
					const py = spawn(process.env.PYTHON_PATH || "python", [require("path").join(__dirname, "recommender.py")]);
					py.stdin.write(JSON.stringify({ query: "warmup", top_k: 1 }));
					py.stdin.end();
					let out = ""; let err = "";
					py.stdout.on("data", (d) => (out += d.toString()));
					py.stderr.on("data", (d) => (err += d.toString()));
					py.on("close", (code) => {
						if (code === 0) console.log("Recommender warmup complete ✅");
						else console.warn("Recommender warmup failed:", err || out);
					});
				} catch (e) {
					console.warn("Warmup spawn error", e);
				}
			}
		});
	})
	.catch((err) => {
		console.error("Failed to connect DB", err);
		process.exit(1);
	});


