import { useEffect, useState } from "react";
import { api } from "../api/client";
import { useAuth } from "../contexts/AuthContext";

interface AdminUser { _id: string; name: string; phone: string; role: "user" | "admin"; createdAt: string }
interface UsersRes { users: AdminUser[]; total: number; page: number; pages: number }

interface AdminPrompt {
  _id: string;
  prompt: string;
  response: string;
  created_at: string;
  user_id: { _id: string; name: string; phone: string } | null;
  category_id: { name: string } | null;
  sub_category_id: { name: string } | null;
}
interface PromptsRes { items: AdminPrompt[]; total: number; page: number; pages: number }

export default function Admin() {
  const [tab, setTab] = useState<"users" | "prompts">("users");
  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
      <div className="flex gap-2 mb-4">
        <TabBtn active={tab === "users"} onClick={() => setTab("users")}>Users</TabBtn>
        <TabBtn active={tab === "prompts"} onClick={() => setTab("prompts")}>All Prompts</TabBtn>
      </div>
      {tab === "users" ? <UsersTab /> : <PromptsTab />}
    </div>
  );
}

function TabBtn({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className={`px-4 py-2 rounded-md text-sm font-medium transition ${active ? "bg-slate-900 text-white shadow-sm" : "bg-white border hover:bg-slate-50"}`}>
      {children}
    </button>
  );
}

function UsersTab() {
  const [data, setData] = useState<UsersRes | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { user: currentUser } = useAuth();

  const fetchUsers = () => {
    const q = new URLSearchParams({ page: String(page), limit: "10" });
    if (search) q.set("search", search);
    api<UsersRes>(`/api/admin/users?${q}`).then(setData).catch(console.error);
  };

  useEffect(() => {
    fetchUsers();
  }, [page, search]);

  const handleRoleChange = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "admin" ? "user" : "admin";
    if (!window.confirm(`Are you sure you want to change this user to ${newRole}?`)) return;

    try {
      await api(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      });
      fetchUsers();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  return (
    <div>
      <input
        placeholder="Search by name or phone..."
        value={search}
        onChange={(e) => { setPage(1); setSearch(e.target.value); }}
        className="mb-4 w-full md:w-80 rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-slate-200"
      />
      <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left border-b">
            <tr>
              <Th>Name</Th><Th>Phone</Th><Th>Role</Th><Th>Joined</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {data?.users.map((u) => (
              <tr key={u._id} className="border-t hover:bg-slate-50/50">
                <Td>{u.name}</Td>
                <Td>{u.phone}</Td>
                <Td>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${u.role === "admin" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {u.role}
                  </span>
                </Td>
                <Td>{new Date(u.createdAt).toLocaleDateString()}</Td>
                <Td>
                  {u._id !== currentUser?.id && (
                    <button
                      onClick={() => handleRoleChange(u._id, u.role)}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      Make {u.role === "admin" ? "User" : "Admin"}
                    </button>
                  )}
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={data?.pages ?? 1} onChange={setPage} />
    </div>
  );
}

function PromptsTab() {
  const [data, setData] = useState<PromptsRes | null>(null);
  const [page, setPage] = useState(1);
  const [userId, setUserId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [categories, setCategories] = useState<{ _id: string; name: string }[]>([]);

  useEffect(() => {
    api<{ categories: { _id: string; name: string }[] }>("/api/categories")
      .then((d) => setCategories(d.categories)).catch(() => { });
  }, []);

  useEffect(() => {
    const q = new URLSearchParams({ page: String(page), limit: "20" });
    if (userId) q.set("user_id", userId);
    if (categoryId) q.set("category_id", categoryId);
    api<PromptsRes>(`/api/admin/prompts?${q}`).then(setData).catch(console.error);
  }, [page, userId, categoryId]);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4">
        <input
          placeholder="Filter by User ID"
          value={userId}
          onChange={(e) => { setPage(1); setUserId(e.target.value); }}
          className="rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200"
        />
        <select
          value={categoryId}
          onChange={(e) => { setPage(1); setCategoryId(e.target.value); }}
          className="rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200 bg-white"
        >
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>
      <ul className="space-y-3">
        {data?.items.map((p) => (
          <li key={p._id} className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <button
              onClick={() => setOpenId(openId === p._id ? null : p._id)}
              className="w-full text-left p-4 flex justify-between gap-4 hover:bg-slate-50 transition"
            >
              <div className="min-w-0">
                <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                  {p.user_id?.name} ({p.user_id?.phone}) · {p.category_id?.name}
                </div>
                <div className="font-semibold text-slate-800 truncate">{p.prompt}</div>
              </div>
              <span className="text-slate-400">{openId === p._id ? "▲" : "▼"}</span>
            </button>
            {openId === p._id && (
              <div className="px-4 pb-4 border-t pt-3 text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                {p.response}
              </div>
            )}
          </li>
        ))}
      </ul>
      <Pagination page={page} pages={data?.pages ?? 1} onChange={setPage} />
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) { return <th className="px-4 py-3 font-semibold text-slate-700">{children}</th>; }
function Td({ children }: { children: React.ReactNode }) { return <td className="px-4 py-3 text-slate-600">{children}</td>; }

function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-6 text-sm font-medium">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)}
        className="px-4 py-2 rounded border bg-white disabled:opacity-40 hover:bg-slate-50 transition">Prev</button>
      <span className="text-slate-500">Page {page} of {pages}</span>
      <button disabled={page >= pages} onClick={() => onChange(page + 1)}
        className="px-4 py-2 rounded border bg-white disabled:opacity-40 hover:bg-slate-50 transition">Next</button>
    </div>
  );
}