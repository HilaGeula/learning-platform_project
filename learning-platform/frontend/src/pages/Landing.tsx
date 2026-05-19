import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="max-w-3xl">
        <div className="mb-6 inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-900">
          ✨ Powered by OpenAI
        </div>
        <h2 className="text-5xl font-extrabold tracking-tight text-slate-900 sm:text-6xl mb-6">
          Learn anything, <span className="text-blue-600">guided by AI</span>.
        </h2>
        <p className="text-lg text-slate-600 mb-10 leading-relaxed">
          Our platform acts as your personal AI tutor, instantly transforming your curiosity into structured, comprehensive lessons.
          It is designed to help you master new subjects efficiently.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {user ? (
            <Link to="/dashboard" className="px-8 py-3 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-700 transition">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/register" className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition">
                Start Learning Now
              </Link>
              <Link to="/login" className="px-8 py-3 bg-white border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition">
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
        <Feature icon="📚" title="Structured Content" desc="AI generates intro, key concepts, and summaries." />
        <Feature icon="⚡" title="Instant Learning" desc="No more searching. Get the facts you need immediately." />
        <Feature icon="🎯" title="Custom Prompts" desc="Pick any sub-category and guide the AI to teach exactly what you want." />
      </div>
    </div>
  );
}

function Feature({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm text-left">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
    </div>
  );
}