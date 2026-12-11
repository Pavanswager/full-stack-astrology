const palettes = [
  ["#e9d9ff", "#4b2a8a"],
  ["#ffe6c2", "#8a4f0a"],
  ["#cdeeea", "#1f5c59"],
  ["#ffd9e0", "#8a2a45"],
  ["#dfe4ff", "#2e3a8a"],
];

// Same name always gets the same colours
function pick(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 997;
  return palettes[h % palettes.length];
}

export default function Avatar({ name = "?", size = 44 }) {
  const [bg, fg] = pick(name);
  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        background: bg,
        color: fg,
        fontSize: size * 0.42,
      }}
      className="rounded-full font-bold flex items-center justify-center shrink-0 font-display"
    >
      {name.trim()[0]?.toUpperCase() || "?"}
    </div>
  );
}