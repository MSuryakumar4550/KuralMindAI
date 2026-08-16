/* ─── Speech token particles that float then fly into input boxes ─── */
export function SpeechTokens({
  words,
  phase,
}: {
  words: string[];
  phase: 'idle' | 'floating' | 'flying';
}) {
  if (phase === 'idle') return null;

  return (
    <div
      aria-live="polite"
      aria-label="Speech recognition in progress"
      className={`speech-tokens-band ${phase}`}
    >
      {/* Shimmer sweep */}
      <span aria-hidden="true" className="speech-sweep-bar" />

      {words.length === 0 ? (
        <span className="speech-listening-hint">Listening…</span>
      ) : (
        words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            className="speech-token"
            style={{
              /* stagger both the pop-in and the fly-out per word */
              animationDelay: `${i * 18}ms`,
              fontFamily: "var(--font-serif), var(--font-tamil)",
            }}
          >
            {word}
          </span>
        ))
      )}
    </div>
  );
}
