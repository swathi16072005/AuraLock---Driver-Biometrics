import React from 'react';
import { MetricFingerprint } from '../types/auralock';

interface RadarChartProps {
  baseline: MetricFingerprint;
  current: MetricFingerprint;
  isAnomalous?: boolean;
}

interface MetricDef {
  key: keyof MetricFingerprint;
  label: string;
  unit: string;
}

const METRICS: MetricDef[] = [
  { key: 'aggressionIndex', label: 'Aggression Index', unit: 'pts' },
  { key: 'corneringSmoothness', label: 'Corner Smoothness', unit: 'pts' },
  { key: 'brakingRampRate', label: 'Braking Ramp Rate', unit: 'bar/s' },
  { key: 'throttleLatency', label: 'Throttle Latency', unit: 'ms' },
  { key: 'microSteeringJerk', label: 'Micro-Steer Jerk', unit: 'deg/s²' },
  { key: 'pedalTransitionVel', label: 'Pedal Transition', unit: 'vel' },
];

export const RadarChart: React.FC<RadarChartProps> = ({ baseline, current, isAnomalous = false }) => {
  const size = 320;
  const center = size / 2;
  const maxRadius = center - 45;
  const total = METRICS.length;

  const getCoordinates = (value: number, index: number) => {
    // 0 to 100 normalized
    const normalized = Math.max(0, Math.min(100, value)) / 100;
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r = normalized * maxRadius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y, angle };
  };

  // Concentric polygon rings (25%, 50%, 75%, 100%)
  const rings = [0.25, 0.5, 0.75, 1.0];

  const getRingPath = (fraction: number) => {
    return METRICS.map((_, i) => {
      const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
      const r = fraction * maxRadius;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ') + ' Z';
  };

  // Baseline polygon path
  const baselinePath =
    METRICS.map((m, i) => {
      const { x, y } = getCoordinates(baseline[m.key], i);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ') + ' Z';

  // Current session polygon path
  const currentPath =
    METRICS.map((m, i) => {
      const { x, y } = getCoordinates(current[m.key], i);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ') + ' Z';

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg width={size} height={size} className="overflow-visible select-none">
          {/* Concentric grid rings */}
          {rings.map((fraction, idx) => (
            <path
              key={idx}
              d={getRingPath(fraction)}
              fill="none"
              stroke="#1e293b"
              strokeWidth="1"
              strokeDasharray={idx < 3 ? '3 3' : 'none'}
            />
          ))}

          {/* Radial axis spokes */}
          {METRICS.map((_, i) => {
            const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
            const x = center + maxRadius * Math.cos(angle);
            const y = center + maxRadius * Math.sin(angle);
            return (
              <line
                key={i}
                x1={center}
                y1={center}
                x2={x}
                y2={y}
                stroke="#24334d"
                strokeWidth="1"
              />
            );
          })}

          {/* Baseline polygon (Learned manifold) */}
          <path
            d={baselinePath}
            fill="rgba(18, 198, 179, 0.15)"
            stroke="#12C6B3"
            strokeWidth="2"
            strokeDasharray="4 2"
          />

          {/* Current session polygon */}
          <path
            d={currentPath}
            fill={isAnomalous ? 'rgba(244, 63, 94, 0.3)' : 'rgba(0, 82, 255, 0.25)'}
            stroke={isAnomalous ? '#f43f5e' : '#0052FF'}
            strokeWidth="2.5"
            className="transition-all duration-300"
          />

          {/* Vertices for current session */}
          {METRICS.map((m, i) => {
            const { x, y } = getCoordinates(current[m.key], i);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="4.5"
                fill={isAnomalous ? '#f43f5e' : '#0052FF'}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            );
          })}

          {/* Labels on outer perimeter */}
          {METRICS.map((m, i) => {
            const angle = (Math.PI * 2 * i) / total - Math.PI / 2;
            const labelRadius = maxRadius + 20;
            const x = center + labelRadius * Math.cos(angle);
            const y = center + labelRadius * Math.sin(angle);

            let anchor: 'middle' | 'start' | 'end' = 'middle';
            if (Math.cos(angle) > 0.3) anchor = 'start';
            else if (Math.cos(angle) < -0.3) anchor = 'end';

            return (
              <text
                key={i}
                x={x}
                y={y + 4}
                fill="#94a3b8"
                fontSize="10"
                fontFamily="JetBrains Mono"
                textAnchor={anchor}
              >
                {m.label}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 text-xs font-mono mt-3">
        <div className="flex items-center gap-2">
          <span className="w-3 h-1 bg-[#12C6B3] border border-[#12C6B3] rounded-full inline-block" />
          <span className="text-slate-300">Enrolled Baseline</span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-1 rounded-full inline-block ${
              isAnomalous ? 'bg-rose-500' : 'bg-[#0052FF]'
            }`}
          />
          <span className={isAnomalous ? 'text-rose-400 font-bold' : 'text-slate-300'}>
            Current Session {isAnomalous ? '(Attacker Manifold)' : ''}
          </span>
        </div>
      </div>
    </div>
  );
};
