export default function SavedList({ items, onRemove }) {
	if (!items?.length) return null;
	return (
		<div className="space-y-2">
			{items.map((it) => (
				<div key={it._id || it.doi} className="card px-4 py-3 flex justify-between items-center">
					<div>
						<div className="font-medium text-slate-900 dark:text-white/90">{it.title}</div>
						<div className="text-xs text-slate-600 dark:text-white/60">{it.doi}</div>
					</div>
					<button className="text-red-600 dark:text-red-300 hover:opacity-90" onClick={() => onRemove?.(it)}>
						Remove
					</button>
				</div>
			))}
		</div>
	);
}


