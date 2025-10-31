const mongoose = require("mongoose");

const QuerySchema = new mongoose.Schema(
	{
		text: { type: String, required: true },
		category: { type: String, default: null },
		results: { type: Array, default: [] },
	},
	{ timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model("Query", QuerySchema);


