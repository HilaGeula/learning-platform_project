import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const link = "px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-100";
  const active = "bg-slate-200 text-slate-900";

  return (
    <header className="border-b bg-white">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-bold text-lg">🤖 AI Learn</Link>
        <nav className="flex items-center gap-2">
          {user ? (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => `${link} ${isActive ? active : ""}`}>Dashboard</NavLink>
              <NavLink to="/history" className={({ isActive }) => `${link} ${isActive ? active : ""}`}>History</NavLink>
              {user.role === "admin" && (
                <NavLink to="/admin" className={({ isActive }) => `${link} ${isActive ? active : ""}`}>Admin</NavLink>
              )}
              <span className="text-sm text-slate-500 ml-2 hidden sm:inline">{user.name}</span>
              <button onClick={() => { logout(); navigate("/login"); }} className="ml-2 text-sm px-3 py-2 rounded-md bg-slate-900 text-white hover:bg-slate-700">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={link}>Login</Link>
              <Link to="/register" className="ml-2 text-sm px-3 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700">Get Started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
