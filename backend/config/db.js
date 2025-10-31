const mongoose = require("mongoose");

async function connectDB() {
	const uri = process.env.MONGODB_URI;
	await mongoose.connect(uri, {
		bufferCommands: false,
	});

	// Immediate success log
	console.log(`MongoDB connected successfully ✅`);

	mongoose.connection.on("connected", () => {
		console.log(`MongoDB connected: ${uri}`);
	});

	mongoose.connection.on("error", (err) => {
		console.error("MongoDB connection error:", err);
	});
}

module.exports = { connectDB };
