import { Routes, Route, Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import List from "./pages/List.jsx";
import Chat from "./pages/Chat.jsx";
import Avatar from "./pages/Avatar.jsx";

// Only logged-in people can see these pages
function Private({ children }) {
  return localStorage.getItem("token") ? children : <Navigate to="/login" replace />;
}

// Logged-in people don't need the login / register pages
function Guest({ children }) {
  return localStorage.getItem("token") ? <Navigate to="/" replace /> : children;
}

function NotFound() {
  return (
    <div className="text-center py-20">
      <p className="font-display text-6xl text-[var(--gold-deep)]">♄&#xFE0E;</p>
      <h1 className="font-display text-3xl mt-2">This page is out of orbit</h1>
      <Link to="/" className="btn-gold mt-6">Go home</Link>
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();
  useLocation(); // re-renders on every page change so the navbar stays in sync

  const user = JSON.parse(localStorage.getItem("user") || "null");

  function logout() {
    localStorage.clear();
    navigate("/login");
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="sky text-white sticky top-0 z-20 shadow-lg">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-display text-2xl font-semibold flex items-center gap-2">
            <span className="text-[var(--gold)]">☽&#xFE0E;</span> Astro Chat
          </Link>

          <div className="flex gap-3 items-center">
            {user ? (
              <>
                <div className="hidden sm:flex items-center gap-2">
                  <Avatar name={user.name} size={32} />
                  <div className="leading-tight">
                    <p className="text-sm font-semibold">{user.name}</p>
                    <p className="text-xs text-white/70 capitalize">{user.role}</p>
                  </div>
                </div>
                <button onClick={logout} className="btn-ghost text-sm">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm hover:text-[var(--gold)]">Login</Link>
                <Link to="/register" className="btn-gold text-sm">Register</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Pages */}
      <main className="flex-1 w-full max-w-5xl mx-auto p-4">
        <Routes>
          <Route path="/register" element={<Guest><Register /></Guest>} />
          <Route path="/login" element={<Guest><Login /></Guest>} />
          <Route path="/" element={<Private><List /></Private>} />
          <Route path="/chat/:id" element={<Private><Chat /></Private>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="text-center text-xs text-[var(--muted)] py-5 px-4">
        Astrology offers guidance and perspective. It is not a substitute for medical, legal or financial advice.
      </footer>
    </div>
  );
}