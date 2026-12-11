import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api.js";
import ZodiacRing from "../pages/ZodiacRing.jsx";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/api/login", "POST", { email, password });

      // Save the token and user info in the browser
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/"); // go to the List page
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card overflow-hidden grid md:grid-cols-2 mt-4 shadow-lg">
      {/* Left: the one memorable element, a slow-turning zodiac wheel */}
      <div className="sky text-white p-8 flex flex-col items-center justify-center text-center gap-6">
        <ZodiacRing />
        <div>
          <h2 className="font-display text-3xl font-semibold">Ask a real astrologer</h2>
          <p className="text-white/75 mt-2 max-w-xs mx-auto">
            Share your birth details, ask about career, marriage or health, and get a personal reply in chat.
          </p>
        </div>
      </div>

      {/* Right: form */}
      <form onSubmit={handleSubmit} className="p-8 flex flex-col justify-center">
        <h1 className="font-display text-3xl font-semibold mb-1">Welcome back</h1>
        <p className="text-[var(--muted)] mb-6">Login to continue your conversations.</p>

        {error && (
          <p role="alert" className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-2 mb-4 text-sm">
            {error}
          </p>
        )}

        <label className="text-sm font-medium mb-1" htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input mb-4"
        />

        <label className="text-sm font-medium mb-1" htmlFor="password">Password</label>
        <div className="relative mb-6">
          <input
            id="password"
            type={show ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input pr-16"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[var(--ink-2)] underline"
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>

        <button className="btn-gold w-full" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="mt-5 text-sm text-center">
          New here?{" "}
          <Link to="/register" className="text-[var(--ink-2)] font-semibold underline">
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}
