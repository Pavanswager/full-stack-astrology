import { useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar.jsx";

// Short, readable ID built from the database id, e.g. AST4F2A91
export const shortId = (id = "") => "AST" + String(id).slice(-6).toUpperCase();

const split = (s = "") => s.split(",").map((x) => x.trim()).filter(Boolean);

export default function AstrologerCard({ p }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const about = p.about || "";
  const isLong = about.length > 120;
  const first = p.name.split(" ")[0];

  async function copyId() {
    try {
      await navigator.clipboard.writeText(shortId(p._id));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: ignore */
    }
  }

  return (
    <article className="card overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
      {/* Top: photo ring, name, ID, speciality */}
      <div className="p-5 flex gap-4">
        <div
          className="rounded-full p-[3px] h-fit shrink-0"
          style={{ background: "linear-gradient(135deg, var(--gold), #f6d58f 60%, var(--gold-deep))" }}
        >
          <div className="rounded-full bg-white p-[2px]">
            <Avatar name={p.name} size={64} />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[1.65rem] font-semibold leading-tight truncate">{p.name}</h2>

          <button
            onClick={copyId}
            title="Copy ID"
            className="mt-1 inline-flex items-center gap-1.5 text-xs bg-[#f3effb] text-[var(--ink-2)] rounded-md px-2 py-1 font-mono hover:bg-[#e9e2f7]"
          >
            ID: {shortId(p._id)}
            <span className="text-[var(--muted)] font-sans">{copied ? "Copied" : "Copy"}</span>
          </button>

          <p className="text-sm text-[var(--text)] mt-2 truncate">{split(p.speciality).join(", ")}</p>
        </div>
      </div>

      {/* Facts row */}
      <div className="grid grid-cols-2 border-y border-[var(--line)] text-center bg-[#faf8fe]">
        <div className="py-2.5 border-r border-[var(--line)]">
          <p className="font-semibold">{p.experience || 0} yrs</p>
          <p className="text-xs text-[var(--muted)]">Experience</p>
        </div>
        <div className="py-2.5 px-2">
          <p className="font-semibold truncate">{split(p.languages).join(", ") || "Not added"}</p>
          <p className="text-xs text-[var(--muted)]">Languages</p>
        </div>
      </div>

      {/* Description */}
      <div className="p-5 flex-1">
        <p className="text-sm font-semibold mb-1">About {first}</p>
        <p
          className={"text-sm text-[var(--muted)] leading-relaxed border-l-2 border-[var(--gold)] pl-3 " + (open ? "" : "line-clamp-3")}
        >
          {about || "This astrologer has not added a description yet."}
        </p>
        {isLong && (
          <button onClick={() => setOpen(!open)} className="text-sm text-[var(--ink-2)] font-semibold mt-1.5 underline">
            {open ? "Show less" : "Read more"}
          </button>
        )}
      </div>

      {/* Action */}
      <div className="px-5 pb-5">
        <Link to={"/chat/" + p._id} className="btn-gold w-full block">
          Chat with {first}
        </Link>
      </div>
    </article>
  );
}