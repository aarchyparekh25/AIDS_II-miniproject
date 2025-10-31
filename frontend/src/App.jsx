import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import SearchBar from './components/SearchBar';
import PaperCard from './components/PaperCard';
import SavedList from './components/SavedList';
import { useTheme } from './components/ui/themeprovider.jsx';

function Home({ onSearch, loading, error, results, onSave }) {
  return (
    <div className="space-y-8">
      <div className="card p-4">
        <SearchBar onSearch={onSearch} />
      </div>
      {loading && (
        <div className="flex items-center gap-3 text-white/80">
          <span className="spinner" />
          <span>Finding the most relevant papers...</span>
        </div>
      )}
      {error && <div className="text-red-300">{error}</div>}
      <div className="grid gap-4">
        {results.map((p) => (
          <PaperCard key={p.ID} paper={p} onSave={onSave} />
        ))}
      </div>
    </div>
  );
}

function SavedPage({ API_BASE }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/favorites`);
        const data = await res.json();
        if (res.ok) setItems(data.items || []);
      } catch {}
    })();
  }, [API_BASE]);

  async function removeSaved(item) {
    try {
      await fetch(`${API_BASE}/favorites/${item._id}`, { method: 'DELETE' });
      setItems((s) => s.filter((x) => x._id !== item._id));
    } catch {}
  }

  return (
    <div className="space-y-3">
      <h2 className="text-white/80 font-semibold">Saved Papers</h2>
      <SavedList items={items} onRemove={removeSaved} />
    </div>
  );
}

function App() {
  const { theme, toggleTheme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState([]);
  const [saved, setSaved] = useState([]);

  const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

  async function onSearch({ query, pub_type_filter = 'Both', top_n = 5 }) {
    setLoading(true); setError(''); setResults([]);
    try {
      const res = await fetch(`${API_BASE}/recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, pub_type_filter, top_n })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setResults(Array.isArray(data.results) ? data.results : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function onSave(paper) {
    try {
      // Map TF-IDF metadata -> favorites schema
      const title = paper.Title || paper.title || '';
      const abstract = paper.Abstract || paper.abstract || '';
      const link = paper['Link/DOI'] || '';
      const doi = link.startsWith('https://doi.org/') ? link.replace('https://doi.org/', '') : (paper.doi || link || '');
      const res = await fetch(`${API_BASE}/favorites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, abstract, doi })
      });
      const data = await res.json();
      if (res.ok) setSaved((s) => [data.item, ...s]);
    } catch {}
  }

  async function removeSaved(item) {
    try {
      await fetch(`${API_BASE}/favorites/${item._id}`, { method: 'DELETE' });
      setSaved((s) => s.filter((x) => x._id !== item._id));
    } catch {}
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <header className="sticky top-0 z-10 backdrop-blur border-b border-white/10">
          <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between">
            <Link to="/" className="title-gradient">SRR</Link>
            <nav className="flex items-center gap-4 text-white/80">
              <Link to="/" className="hover:text-white">Search</Link>
              <Link to="/saved" className="hover:text-white">Saved</Link>
              <button className="btn-primary px-3 py-1" onClick={toggleTheme}>{theme === 'dark' ? 'Light' : 'Dark'}</button>
            </nav>
          </div>
        </header>
        <main className="max-w-5xl mx-auto p-6 space-y-8">
          <div className="text-center space-y-3">
            <h1 className="title-gradient">Smart Research Paper Recommender</h1>
            <p className="text-white/70">Discover relevant papers instantly using semantic search.</p>
          </div>
          <Routes>
            <Route path="/" element={<Home onSearch={onSearch} loading={loading} error={error} results={results} onSave={onSave} />} />
            <Route path="/saved" element={<SavedPage API_BASE={API_BASE} />} />
          </Routes>
      
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;