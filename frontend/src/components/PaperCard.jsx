import { useState } from "react";

export default function PaperCard({ paper, onSave }) {
    const [showCite, setShowCite] = useState(false);

    const title = paper.Title || paper.title || "";
    const abstract = paper.Abstract || paper.abstract || "";
    const link = paper["Link/DOI"] || (paper.doi ? `https://doi.org/${paper.doi}` : "");
    const venue = paper.Venue || "";
    const year = paper.Year || "";
    const pubType = paper.Publication_Type || "";
    const domain = paper.Domain || "";
    const authors = paper.Authors || "";
    const ieeeCitation = paper.formatted_citation || "";

    // Build Chicago-style citation WITHOUT DOI per requirement
    const chicagoCitation = `${authors}. "${title}." ${venue}${year ? ", " + year : ""}.`.trim();

    function stripDoi(text) {
        if (!text) return text;
        // Remove patterns like ' DOI: ...' or direct doi urls anywhere in string
        return text
            .replace(/\s*DOI:\s*https?:\/\/doi\.org\/\S+/gi, "")
            .replace(/https?:\/\/doi\.org\/\S+/gi, "")
            .replace(/\s*doi:\s*\S+/gi, "")
            .trim();
    }

    function copyToClipboard(text) {
        if (!text) return;
        navigator.clipboard?.writeText(text).catch(() => {});
    }

    return (
        <div className="card p-5 transition hover:scale-[1.01]">
            <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-white/90">{title}</h3>

            <div className="grid gap-1 text-sm">
                <div className="text-slate-700 dark:text-white/70"><span className="opacity-70">Authors:</span> {authors}</div>
                <div className="text-slate-700 dark:text-white/70"><span className="opacity-70">Year:</span> {year || "-"}</div>
                <div className="text-slate-700 dark:text-white/70"><span className="opacity-70">Publication:</span> {pubType || "-"}</div>
                <div className="text-slate-700 dark:text-white/70"><span className="opacity-70">Venue:</span> {venue || "-"}</div>
                <div className="text-slate-700 dark:text-white/70"><span className="opacity-70">Domain:</span> {domain || "-"}</div>
            </div>

            <p className="text-sm text-slate-700 dark:text-white/70 mt-3 mb-3 leading-relaxed">{abstract}</p>

            <div className="flex flex-wrap items-center gap-3">
                {link && (
                    <a className="text-blue-600 dark:text-blue-300 underline hover:opacity-90" href={link} target="_blank" rel="noreferrer">
                        Open Link
                    </a>
                )}
                <button className="btn-primary px-3 py-1.5" onClick={() => onSave?.(paper)}>
                    Save
                </button>
                <button className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10" onClick={() => setShowCite((s) => !s)}>
                    Citation
                </button>
            </div>

            {showCite && (
                <div className="mt-3 p-3 rounded-lg border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-white/5 text-sm">
                    <div className="font-semibold mb-1">Chicago</div>
                    <div className="mb-2 break-words">{chicagoCitation}</div>
                    <div className="flex gap-2">
                        <button className="px-3 py-1 rounded border border-slate-300 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10" onClick={() => copyToClipboard(chicagoCitation)}>Copy</button>
                        {ieeeCitation && (
                            <button className="px-3 py-1 rounded border border-slate-300 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10" onClick={() => copyToClipboard(stripDoi(ieeeCitation))}>Copy IEEE</button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
