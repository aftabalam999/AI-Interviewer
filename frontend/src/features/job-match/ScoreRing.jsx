/** ScoreRing — a percentage as a ring that fills up. */

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;

const scoreColor = (score) => (score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444');

export default function ScoreRing({ score, size = 148 }) {
  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }} role="img" aria-label={`Match: ${score}%`}>
      <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
        <circle cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="9" className="stroke-surface-border" />
        <circle
          cx="60" cy="60" r={RADIUS} fill="none" strokeWidth="9" strokeLinecap="round" stroke={scoreColor(score)}
          strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - score / 100)}
          visibility={score ? 'visible' : 'hidden'}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display font-bold text-white" style={{ fontSize: size * 0.24 }}>{score}%</span>
    </div>
  );
}
