import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { api } from "../api/client";

interface HistoryItem {
  _id: string;
  prompt: string;
  response: string;
  created_at: string;
  category_id: { name: string } | null;
  sub_category_id: { name: string } | null;
}

export default function History() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    api<{ items: HistoryItem[] }>("/api/prompts/me")
      .then((d) => setItems(d.items))
      .catch((e) => setErr((e as Error).message));
  }, []);

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Your learning history</h1>
      {err && <p className="text-red-600">{err}</p>}
      {items.length === 0 && <p className="text-slate-500">No lessons yet.</p>}
      <ul className="space-y-3">
        {items.map((it) => (
          <li key={it._id} className="bg-white border rounded-xl shadow-sm">
            <button
              onClick={() => setOpenId(openId === it._id ? null : it._id)}
              className="w-full text-left p-4 flex justify-between items-start gap-4"
            >
              <div>
                <div className="text-xs text-slate-500">
                  {it.category_id?.name} → {it.sub_category_id?.name} · {new Date(it.created_at).toLocaleString()}
                </div>
                <div className="font-medium mt-1">{it.prompt}</div>
              </div>
              <span className="text-slate-400 text-sm">{openId === it._id ? "▲" : "▼"}</span>
            </button>
            {openId === it._id && (
              <div className="px-4 pb-4 prose-lesson border-t pt-3">
                <ReactMarkdown>{it.response}</ReactMarkdown>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
