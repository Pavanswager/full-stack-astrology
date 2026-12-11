const glyphs = "♈♉♊♋♌♍♎♏♐♑♒♓".split("");

export default function ZodiacRing() {
  return (
    <div className="zodiac-ring" aria-hidden="true">
      {glyphs.map((g, i) => (
        <span
          key={i}
          style={{ transform: `rotate(${i * 30}deg) translateY(calc(var(--r) * -1))` }}
        >
          {/* \uFE0E forces the text glyph instead of an emoji */}
          {g + "\uFE0E"}
        </span>
      ))}
      <div className="zodiac-core">☉&#xFE0E;</div>
    </div>
  );
}