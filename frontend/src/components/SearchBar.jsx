import { useState } from "react";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "./ui/select.jsx";

export default function SearchBar({ onSearch }) {
	const [text, setText] = useState("");
	const [pubType, setPubType] = useState("Both");

	function submit(e) {
		e.preventDefault();
		if (!text.trim()) return;
		onSearch({ query: text.trim(), pub_type_filter: pubType, top_n: 5 });
	}

	return (
		<form onSubmit={submit} className="flex flex-col sm:flex-row gap-3 w-full">
			<input
				type="text"
				className="input flex-1"
				placeholder="Enter your research topic..."
				value={text}
				onChange={(e) => setText(e.target.value)}
			/>

			<Select value={pubType} onValueChange={setPubType}>
				<SelectTrigger className="w-44 dark:bg-white/5 dark:border-white/10 dark:text-white">
					<SelectValue placeholder="Both" />
				</SelectTrigger>
				<SelectContent className="dark:bg-[#0f172a] dark:text-white dark:border-white/10">
					<SelectItem value="Both">Both</SelectItem>
					<SelectItem value="Journal">Journal</SelectItem>
					<SelectItem value="Conference">Conference</SelectItem>
				</SelectContent>
			</Select>

			<button className="btn-primary" type="submit">
				Find Papers
			</button>
		</form>
	);
}
