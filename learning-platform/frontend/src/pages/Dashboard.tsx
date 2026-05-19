import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { api } from "../api/client";

interface Category { _id: string; name: string }
interface SubCategory { _id: string; name: string; category_id: string }

export default function Dashboard() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subs, setSubs] = useState<SubCategory[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [subId, setSubId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api<{ categories: Category[] }>("/api/categories")
      .then((d) => setCategories(d.categories))
      .catch((e) => setErr((e as Error).message));
  }, []);

  useEffect(() => {
    setSubId("");
    setSubs([]);
    if (!categoryId) return;
    api<{ subCategories: SubCategory[] }>(`/api/categories/${categoryId}/sub-categories`)
      .then((d) => setSubs(d.subCategories))
      .catch((e) => setErr((e as Error).message));
  }, [categoryId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setResponse(null);
    setLoading(true);
    try {
      const data = await api<{ prompt: { response: string } }>("/api/prompts", {
        method: "POST",
        body: JSON.stringify({ category_id: categoryId, sub_category_id: subId, prompt }),
      });
      setResponse(data.prompt.response);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-1">What do you want to learn?</h1>
      <p className="text-slate-500 mb-6">Pick a category, sub-category, and ask anything.</p>

      <form onSubmit={submit} className="bg-white border rounded-xl p-5 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select label="Category" value={categoryId} onChange={setCategoryId}
            options={categories.map((c) => ({ value: c._id, label: c.name }))} />
          <Select label="Sub-category" value={subId} onChange={setSubId} disabled={!categoryId}
            options={subs.map((s) => ({ value: s._id, label: s.name }))} />
        </div>
        <label className="block">
          <span className="text-sm font-medium">Your prompt</span>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            required
            rows={4}
            placeholder="e.g. Teach me about black holes"
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
        </label>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button
          disabled={loading || !categoryId || !subId || !prompt.trim()}
          className="bg-slate-900 text-white px-4 py-2 rounded-md hover:bg-slate-700 disabled:opacity-50"
        >
          {loading ? "Generating lesson…" : "Generate lesson"}
        </button>
      </form>

      {response && (
        <div className="mt-6 bg-white border rounded-xl p-5 shadow-sm">
          <h2 className="text-lg font-semibold mb-3">Lesson</h2>
          <div className="prose-lesson"><ReactMarkdown>{response}</ReactMarkdown></div>
        </div>
      )}
    </div>
  );
}

function Select({
  label, value, onChange, options, disabled,
}: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        required
        className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 disabled:bg-slate-100"
      >
        <option value="">— select —</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}
