const mongoose = require("mongoose");

const FavoriteSchema = new mongoose.Schema(
	{
		userId: { type: String, required: true },
		title: { type: String, required: true },
		abstract: { type: String, default: "" },
		doi: { type: String, required: true },
	},
	{ timestamps: true }
);

module.exports = mongoose.model("Favorite", FavoriteSchema);


