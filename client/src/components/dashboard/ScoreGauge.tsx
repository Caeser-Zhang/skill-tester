interface ScoreGaugeProps {
  score: number;
  maxScore?: number;
  label?: string;
  size?: number;
}

export default function ScoreGauge({ score, maxScore = 100, label, size = 160 }: ScoreGaugeProps) {
  const percentage = (score / maxScore) * 100;
  const radius = 65;
  const circumference = Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  
  const getScoreColor = (pct: number) => {
    if (pct >= 80) return '#6366f1';
    if (pct >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const getRating = (pct: number) => {
    if (pct >= 90) return '优秀';
    if (pct >= 80) return '良好';
    if (pct >= 60) return '及格';
    return '待改进';
  };

  const getStars = (pct: number) => {
    if (pct >= 90) return 5;
    if (pct >= 80) return 4;
    if (pct >= 60) return 3;
    if (pct >= 40) return 2;
    return 1;
  };

  const color = getScoreColor(percentage);
  const rating = getRating(percentage);
  const stars = getStars(percentage);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size / 2 + 20 }}>
        <svg width={size} height={size / 2 + 20} viewBox="0 0 160 100">
          <path
            d="M 15 85 A 65 65 0 0 1 145 85"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 15 85 A 65 65 0 0 1 145 85"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ marginTop: -10 }}>
          <span className="text-3xl font-bold text-text-primary font-display">{score}</span>
          <span className="text-xs text-text-muted">/{maxScore}</span>
        </div>
      </div>
      <div className="flex items-center gap-1 mt-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={`text-sm ${i < stars ? 'text-warning' : 'text-gray-200'}`}>★</span>
        ))}
      </div>
      <span className="text-xs font-medium text-accent mt-1">{rating}</span>
      {label && <span className="text-[10px] text-text-muted mt-0.5">{label}</span>}
    </div>
  );
}
