import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api } from "../api.js";

const SPECIALITIES = ["Vedic", "Tarot", "Numerology", "Palmistry", "Vastu", "KP Astrology", "Lal Kitab", "Horary"];
const LANGUAGES = ["English", "Hindi", "Kannada", "Tamil", "Telugu", "Malayalam", "Marathi", "Bengali", "Gujarati"];

// Turns "Vedic, Tarot" into ["Vedic", "Tarot"] and back
const toList = (s) => s.split(",").map((x) => x.trim()).filter(Boolean);
const toText = (list) => list.join(", ");

export default function Register() {
  const navigate = useNavigate();

  // One object holds every field of the form
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "client",
    experience: "",
    speciality: "",
    languages: "",
    about: "",
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Updates one field. e.target.name tells us which one changed.
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Adds or removes one chip from a comma-separated field
  function toggle(field, value) {
    const list = toList(form[field]);
    const next = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
    setForm({ ...form, [field]: toText(next) });
  }

  async function handleSubmit(e) {
    e.preventDefault(); // stops the browser from reloading the page
    setError("");

    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    if (form.role === "astrologer") {
      if (!form.speciality) return setError("Pick at least one speciality.");
      if (!form.languages) return setError("Pick at least one language.");
    }

    setLoading(true);
    try {
      await api("/api/register", "POST", form);
      alert("Registered! Please login.");
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const isAstro = form.role === "astrologer";
  const label = "text-sm font-medium mb-1 block";

  return (
    <form onSubmit={handleSubmit} className="card p-6 sm:p-8 mt-4 max-w-xl mx-auto shadow-lg">
      <h1 className="font-display text-3xl font-semibold mb-1">Create your account</h1>
      <p className="text-[var(--muted)] mb-6">Join as a client to ask questions, or as an astrologer to answer them.</p>

      {error && (
        <p role="alert" className="bg-red-50 text-red-700 border border-red-200 rounded-lg p-2 mb-4 text-sm">
          {error}
        </p>
      )}

      {/* Role picker */}
      <div className="grid grid-cols-2 gap-3 mb-5" role="radiogroup" aria-label="I am a">
        {[
          ["client", "Client", "I want guidance"],
          ["astrologer", "Astrologer", "I want to guide"],
        ].map(([value, title, sub]) => (
          <button
            type="button"
            key={value}
            role="radio"
            aria-checked={form.role === value}
            onClick={() => setForm({ ...form, role: value })}
            className={
              "text-left rounded-xl border-2 p-3 transition " +
              (form.role === value
                ? "border-[var(--gold)] bg-[#fff8ec]"
                : "border-[var(--line)] hover:border-[var(--gold)]")
            }
          >
            <p className="font-display text-xl font-semibold">{title}</p>
            <p className="text-sm text-[var(--muted)]">{sub}</p>
          </button>
        ))}
      </div>

      <label className={label} htmlFor="name">Name</label>
      <input id="name" name="name" required placeholder="Your full name" value={form.name} onChange={handleChange} className="input mb-4" />

      <label className={label} htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required placeholder="you@example.com" value={form.email} onChange={handleChange} className="input mb-4" />

      <label className={label} htmlFor="password">Password</label>
      <div className="relative mb-4">
        <input
          id="password"
          name="password"
          type={show ? "text" : "password"}
          required
          placeholder="At least 6 characters"
          value={form.password}
          onChange={handleChange}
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

      {/* These fields appear only for astrologers */}
      {isAstro && (
        <div className="border-t border-[var(--line)] pt-5 mt-2">
          <h2 className="font-display text-2xl font-semibold mb-3">Your astrologer profile</h2>

          <label className={label} htmlFor="experience">Experience (years)</label>
          <input id="experience" name="experience" type="number" min="0" placeholder="e.g. 8" value={form.experience} onChange={handleChange} className="input mb-4" />

          <p className={label}>Speciality</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {SPECIALITIES.map((s) => (
              <button type="button" key={s} className="chip" aria-pressed={toList(form.speciality).includes(s)} onClick={() => toggle("speciality", s)}>
                {s}
              </button>
            ))}
          </div>

          <p className={label}>Languages you speak</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {LANGUAGES.map((l) => (
              <button type="button" key={l} className="chip" aria-pressed={toList(form.languages).includes(l)} onClick={() => toggle("languages", l)}>
                {l}
              </button>
            ))}
          </div>

          <label className={label} htmlFor="about">About you</label>
          <textarea
            id="about"
            name="about"
            rows={4}
            maxLength={300}
            placeholder="Tell clients how you work and what you can help with."
            value={form.about}
            onChange={handleChange}
            className="input mb-1"
          />
          <p className="text-xs text-[var(--muted)] text-right mb-4">{form.about.length}/300</p>
        </div>
      )}

      <button className="btn-gold w-full mt-2" disabled={loading}>
        {loading ? "Creating account..." : "Register"}
      </button>

      <p className="mt-5 text-sm text-center">
        Already have an account?{" "}
        <Link to="/login" className="text-[var(--ink-2)] font-semibold underline">Login</Link>
      </p>
    </form>
  );
}