import { motion } from 'framer-motion';

interface DimensionScore {
  score: number;
  details: string;
}

interface ScoreRadarProps {
  selfDimensions: Record<string, DimensionScore>;
  discriminatorDimensions: Record<string, DimensionScore>;
}

export default function ScoreRadar({ selfDimensions, discriminatorDimensions }: ScoreRadarProps) {
  const dimensions = Object.keys(selfDimensions);
  const n = dimensions.length;
  const cx = 120, cy = 100, r = 70;

  const dimLabels: Record<string, string> = {
    completeness: '功能完整性',
    quality: '输出质量',
    efficiency: '执行效率',
    compliance: '指令遵循',
  };

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / n - Math.PI / 2;
    const dist = (value / 100) * r;
    return { x: cx + dist * Math.cos(angle), y: cy + dist * Math.sin(angle) };
  };

  const selfPoints = dimensions.map((d, i) => getPoint(i, selfDimensions[d].score));
  const discPoints = dimensions.map((d, i) => getPoint(i, discriminatorDimensions[d].score));

  const toPath = (points: { x: number; y: number }[]) =>
    points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <div className="flex justify-center">
      <svg width={240} height={200} viewBox="0 0 240 200">
        {[20, 40, 60, 80, 100].map(level => (
          <polygon
            key={level}
            points={dimensions.map((_, i) => {
              const p = getPoint(i, level);
              return `${p.x},${p.y}`;
            }).join(' ')}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth={0.5}
            opacity={0.5}
          />
        ))}
        {dimensions.map((d, i) => {
          const outer = getPoint(i, 100);
          return (
            <g key={d}>
              <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#e5e7eb" strokeWidth={0.5} opacity={0.3} />
              <text x={outer.x} y={outer.y - 6} textAnchor="middle" fill="#9ca3af" fontSize={8} fontFamily="var(--font-display)">
                {dimLabels[d] || (d.charAt(0).toUpperCase() + d.slice(1))}
              </text>
            </g>
          );
        })}
        <motion.path
          d={toPath(discPoints)}
          fill="#f59e0b"
          fillOpacity={0.1}
          stroke="#f59e0b"
          strokeWidth={1.5}
          strokeDasharray="4 2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        />
        <motion.path
          d={toPath(selfPoints)}
          fill="#6366f1"
          fillOpacity={0.15}
          stroke="#6366f1"
          strokeWidth={1.5}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        />
        {selfPoints.map((p, i) => (
          <motion.circle
            key={`self-${i}`}
            cx={p.x} cy={p.y} r={3}
            fill="#6366f1"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          />
        ))}
        {discPoints.map((p, i) => (
          <motion.circle
            key={`disc-${i}`}
            cx={p.x} cy={p.y} r={2.5}
            fill="#f59e0b"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          />
        ))}
        <g transform="translate(10, 185)">
          <circle cx={0} cy={0} r={3} fill="#6366f1" />
          <text x={8} y={3} fill="#9ca3af" fontSize={8}>自评</text>
          <circle cx={40} cy={0} r={3} fill="#f59e0b" />
          <text x={48} y={3} fill="#9ca3af" fontSize={8}>判别器</text>
        </g>
      </svg>
    </div>
  );
}
