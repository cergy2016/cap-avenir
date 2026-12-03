import { RIASEC_FAMILIES, RIASEC_ORDER } from '../data/riasecMeta';
import { RiasecFamily, RiasecScores } from '../types/orientation';

interface RiasecRadarChartProps {
  scores: RiasecScores;
  topThree: [RiasecFamily, RiasecFamily, RiasecFamily];
}

export function RiasecRadarChart({ scores, topThree }: RiasecRadarChartProps) {
  const width = 360;
  const height = 290;
  const cx = width / 2;
  const cy = height / 2;
  const maxRadius = 86;
  const levels = [5, 10, 15, 20];

  const getPoint = (index: number, value: number, customRadius?: number): { x: number; y: number } => {
    const angle = (Math.PI * 2 * index) / 6 - Math.PI / 2;
    const radius =
      customRadius ?? (Math.max(0, Math.min(20, value)) / 20) * maxRadius;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  };

  const polygonPoints = RIASEC_ORDER.map((fam, idx) => {
    const pt = getPoint(idx, scores[fam]);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');

  return (
    <div className="flex flex-col items-center w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-[340px] h-auto"
        role="img"
        aria-label={`Graphique radar RIASEC : ${RIASEC_ORDER.map(
          (f) => `${RIASEC_FAMILIES[f].name} ${scores[f]} sur 20`
        ).join(', ')}`}
      >
        {/* Polygones de grille */}
        {levels.map((lvl) => {
          const pts = RIASEC_ORDER.map((_, idx) => {
            const p = getPoint(idx, lvl);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          );
        })}

        {/* Axes */}
        {RIASEC_ORDER.map((_, idx) => {
          const outer = getPoint(idx, 20);
          return (
            <line
              key={idx}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="#E2E8F0"
              strokeWidth="1"
            />
          );
        })}

        {/* Aire du profil */}
        <polygon
          points={polygonPoints}
          fill="rgba(37, 99, 235, 0.16)"
          stroke="#2563EB"
          strokeWidth="2.25"
          strokeLinejoin="round"
        />

        {/* Points et libellés */}
        {RIASEC_ORDER.map((fam, idx) => {
          const pt = getPoint(idx, scores[fam]);
          const labelPt = getPoint(idx, 20, maxRadius + 22);
          const isTop = topThree.includes(fam);
          const meta = RIASEC_FAMILIES[fam];

          const textAnchor =
            idx === 0 || idx === 3 ? 'middle' : idx === 1 || idx === 2 ? 'start' : 'end';

          return (
            <g key={fam}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isTop ? 5 : 3.5}
                fill={isTop ? meta.colorHex : '#64748B'}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor={textAnchor}
                dominantBaseline="central"
                className="text-[12px] font-semibold"
                fill={isTop ? '#0F172A' : '#64748B'}
              >
                {meta.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
