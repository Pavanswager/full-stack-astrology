import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import Avatar from "../pages/Avatar.jsx";
import AstrologerCard from "../pages/AstrologerCard.jsx";

const split = (s = "") => s.split(",").map((x) => x.trim()).filter(Boolean);

function Skeletons() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="card p-5">
          <div className="flex gap-3 mb-4">
            <div className="skeleton w-12 h-12 rounded-full" />
            <div className="flex-1">
              <div className="skeleton h-4 w-2/3 mb-2" />
              <div className="skeleton h-3 w-1/3" />
            </div>
          </div>
          <div className="skeleton h-3 w-full mb-2" />
          <div className="skeleton h-3 w-4/5" />
        </div>
      ))}
    </div>
  );
}

export default function List() {
  const user = JSON.parse(localStorage.getItem("user"));
  const isAstro = user.role === "astrologer";

  const [people, setPeople] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("All");
  const [sort, setSort] = useState("experience");

  useEffect(() => {
    api("/api/users")
      .then((data) => setPeople(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Every speciality that exists, used for the filter chips
  const topics = useMemo(
    () => ["All", ...new Set(people.flatMap((p) => split(p.speciality)))],
    [people]
  );

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = people.filter((p) => {
      const text = [p.name, p.speciality, p.languages, p.about].join(" ").toLowerCase();
      const matchText = !term || text.includes(term);
      const matchTopic = isAstro || topic === "All" || split(p.speciality).includes(topic);
      return matchText && matchTopic;
    });

    if (!isAstro) {
      list = [...list].sort((a, b) =>
        sort === "experience" ? (b.experience || 0) - (a.experience || 0) : a.name.localeCompare(b.name)
      );
    }
    return list;
  }, [people, q, topic, sort, isAstro]);

  // ---------- Astrologer sees clients who messaged ----------
  if (isAstro) {
    return (
      <div className="mt-4">
        <h1 className="font-display text-4xl font-semibold">Namaste, {user.name}</h1>
        <p className="text-[var(--muted)] mb-5">Clients who have messaged you appear here.</p>

        {error && <p role="alert" className="text-red-600 mb-3">{error}</p>}

        {people.length > 0 && (
          <input
            type="search"
            placeholder="Search clients by name"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="input mb-4"
            aria-label="Search clients"
          />
        )}

        {loading && <Skeletons />}

        {!loading && people.length === 0 && !error && (
          <div className="card p-8 text-center">
            <p className="font-display text-2xl">No messages yet</p>
            <p className="text-[var(--muted)] mt-1">When a client writes to you, they will show up here.</p>
          </div>
        )}

        <div className="grid gap-3">
          {shown.map((p) => (
            <div key={p._id} className="card p-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Avatar name={p.name} />
                <span className="font-semibold">{p.name}</span>
              </div>
              <Link to={"/chat/" + p._id} className="btn-gold">Reply</Link>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------- Client sees astrologers ----------
  return (
    <div className="mt-4">
      <h1 className="font-display text-4xl font-semibold">Choose your astrologer</h1>
      <p className="text-[var(--muted)] mb-5">Pick someone whose speciality and language suit your question.</p>

      {error && <p role="alert" className="text-red-600 mb-3">{error}</p>}

      <div className="flex flex-col sm:flex-row gap-3 mb-3">
        <input
          type="search"
          placeholder="Search by name, speciality or language"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="input flex-1"
          aria-label="Search astrologers"
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input sm:w-56" aria-label="Sort astrologers">
          <option value="experience">Most experienced</option>
          <option value="name">Name (A to Z)</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        {topics.map((t) => (
          <button key={t} className="chip" aria-pressed={topic === t} onClick={() => setTopic(t)}>
            {t}
          </button>
        ))}
      </div>

      {loading && <Skeletons />}

      {!loading && !error && people.length === 0 && (
        <div className="card p-8 text-center">
          <p className="font-display text-2xl">No astrologers yet</p>
          <p className="text-[var(--muted)] mt-1">Check back soon.</p>
        </div>
      )}

      {!loading && people.length > 0 && shown.length === 0 && (
        <div className="card p-8 text-center">
          <p className="font-display text-2xl">No match for that search</p>
          <button className="btn-gold mt-4" onClick={() => { setQ(""); setTopic("All"); }}>
            Clear filters
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {shown.map((p) => (
          <AstrologerCard key={p._id} p={p} />
        ))}
      </div>
    </div>
  );
}
