import React, { useState, useRef } from 'react';
import { TelemetryPoint } from '../types/auralock';
import { Eye, EyeOff, Activity, ShieldAlert, Sparkles, SlidersHorizontal } from 'lucide-react';

interface CanBusVisualizerProps {
  telemetry: TelemetryPoint[];
  currentPoint: TelemetryPoint;
}

export const CanBusVisualizer: React.FC<CanBusVisualizerProps> = ({
  telemetry,
  currentPoint,
}) => {
  const [showSteering, setShowSteering] = useState(true);
  const [showThrottle, setShowThrottle] = useState(true);
  const [showBrake, setShowBrake] = useState(true);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const hoveredPoint = hoverIndex !== null && telemetry[hoverIndex] ? telemetry[hoverIndex] : currentPoint;

  // SVG dimensions
  const width = 1000;
  const height = 320;
  const padding = { top: 25, right: 30, bottom: 40, left: 60 };
  const graphWidth = width - padding.left - padding.right;
  const graphHeight = height - padding.top - padding.bottom;

  const count = telemetry.length;

  // Normalization functions
  const getX = (index: number) => {
    if (count <= 1) return padding.left;
    return padding.left + (index / (count - 1)) * graphWidth;
  };

  // Steering: -180 to +180 deg
  const getYSteering = (val: number) => {
    const clamped = Math.max(-180, Math.min(180, val));
    // -180 is bottom, +180 is top
    const norm = (clamped + 180) / 360;
    return padding.top + (1 - norm) * graphHeight;
  };

  // Throttle: 0 to 100%
  const getYThrottle = (val: number) => {
    const clamped = Math.max(0, Math.min(100, val));
    const norm = clamped / 100;
    return padding.top + (1 - norm) * graphHeight;
  };

  // Brake: 0 to 120 bar
  const getYBrake = (val: number) => {
    const clamped = Math.max(0, Math.min(120, val));
    const norm = clamped / 120;
    return padding.top + (1 - norm) * graphHeight;
  };

  // Build SVG path strings
  const steeringPath = telemetry
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getYSteering(p.steeringAngle).toFixed(1)}`)
    .join(' ');

  const throttlePath = telemetry
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getYThrottle(p.throttlePosition).toFixed(1)}`)
    .join(' ');

  const brakePath = telemetry
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getYBrake(p.brakePressure).toFixed(1)}`)
    .join(' ');

  // Gradient area paths for Throttle and Brake
  const throttleArea = `${throttlePath} L ${getX(count - 1)} ${padding.top + graphHeight} L ${getX(0)} ${padding.top + graphHeight} Z`;
  const brakeArea = `${brakePath} L ${getX(count - 1)} ${padding.top + graphHeight} L ${getX(0)} ${padding.top + graphHeight} Z`;

  // Anomaly segments (where anomalyScore > 0.65)
  const anomalyZones = telemetry.map((p, i) => ({
    x: getX(i),
    isAnomaly: p.anomalyScore > 0.65,
    score: p.anomalyScore,
  }));

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * width;
    if (svgX < padding.left || svgX > width - padding.right) {
      setHoverIndex(null);
      return;
    }
    const relativeX = (svgX - padding.left) / graphWidth;
    const closestIdx = Math.round(relativeX * (count - 1));
    setHoverIndex(Math.max(0, Math.min(count - 1, closestIdx)));
  };

  return (
    <div className="bg-[#0b101c] border border-slate-800/90 rounded-2xl p-4 shadow-xl flex flex-col justify-between">
      {/* Header controls & live channel readouts */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#12C6B3]" />
            <h2 className="text-sm font-bold text-white tracking-wide uppercase font-gauge">
              CAN Bus Behavioral Waveforms (Last 30s Window)
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
              Synchronized 500kbps Stream
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time multi-channel telemetry ingested directly from physical sensors over ECU socketcan.
          </p>
        </div>

        {/* Live Channel Values & Visibility Toggles */}
        <div className="flex items-center flex-wrap gap-2 text-xs font-mono">
          {/* Channel 1: Steering Angle */}
          <button
            onClick={() => setShowSteering((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
              showSteering
                ? 'bg-[#12C6B3]/15 text-[#12C6B3] border-[#12C6B3]/40 shadow-sm shadow-[#12C6B3]/20 font-semibold'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            {showSteering ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="w-2 h-2 rounded-full bg-[#12C6B3]" />
            <span>Steering Angle:</span>
            <strong className="text-white ml-0.5 font-bold">
              {hoveredPoint.steeringAngle > 0 ? `+${hoveredPoint.steeringAngle}` : hoveredPoint.steeringAngle}°
            </strong>
          </button>

          {/* Channel 2: Throttle */}
          <button
            onClick={() => setShowThrottle((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
              showThrottle
                ? 'bg-[#0052FF]/20 text-[#6095ff] border-[#0052FF]/50 shadow-sm shadow-[#0052FF]/20 font-semibold'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            {showThrottle ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="w-2 h-2 rounded-full bg-[#0052FF]" />
            <span>Throttle:</span>
            <strong className="text-white ml-0.5 font-bold">{hoveredPoint.throttlePosition}%</strong>
          </button>

          {/* Channel 3: Brake */}
          <button
            onClick={() => setShowBrake((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
              showBrake
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/15 font-semibold'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            {showBrake ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="w-2 h-2 rounded-full bg-[#FFB020]" />
            <span>Brake Pressure:</span>
            <strong className="text-white ml-0.5 font-bold">{hoveredPoint.brakePressure} bar</strong>
          </button>
        </div>
      </div>

      {/* SVG Time-Series Oscilloscope */}
      <div ref={containerRef} className="w-full overflow-hidden relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto select-none"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            {/* Gradients */}
            <linearGradient id="throttleGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0052FF" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0052FF" stopOpacity="0.0" />
            </linearGradient>

            <linearGradient id="brakeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFB020" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#FFB020" stopOpacity="0.0" />
            </linearGradient>

            <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#172238" strokeWidth="0.8" />
            </pattern>
          </defs>

          {/* Background Grid */}
          <rect
            x={padding.left}
            y={padding.top}
            width={graphWidth}
            height={graphHeight}
            fill="#090e1a"
            stroke="#1e293b"
            strokeWidth="1"
            rx="6"
          />
          <rect
            x={padding.left}
            y={padding.top}
            width={graphWidth}
            height={graphHeight}
            fill="url(#gridPattern)"
            rx="6"
          />

          {/* Anomaly threat background highlights */}
          {anomalyZones.map((z, idx) => {
            if (!z.isAnomaly) return null;
            const w = graphWidth / count + 2;
            return (
              <rect
                key={idx}
                x={z.x - w / 2}
                y={padding.top}
                width={w}
                height={graphHeight}
                fill="rgba(244, 63, 94, 0.16)"
              />
            );
          })}

          {/* Horizontal Reference Lines & Labels */}
          {/* Center line for steering 0° */}
          <line
            x1={padding.left}
            y1={padding.top + graphHeight / 2}
            x2={padding.left + graphWidth}
            y2={padding.top + graphHeight / 2}
            stroke="#334155"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
          <text
            x={padding.left - 8}
            y={padding.top + graphHeight / 2 + 4}
            fill="#64748b"
            fontSize="10"
            textAnchor="end"
            fontFamily="JetBrains Mono"
          >
            0° / 50%
          </text>

          {/* Top Label */}
          <text
            x={padding.left - 8}
            y={padding.top + 10}
            fill="#64748b"
            fontSize="10"
            textAnchor="end"
            fontFamily="JetBrains Mono"
          >
            +180° / 100%
          </text>

          {/* Bottom Label */}
          <text
            x={padding.left - 8}
            y={padding.top + graphHeight - 2}
            fill="#64748b"
            fontSize="10"
            textAnchor="end"
            fontFamily="JetBrains Mono"
          >
            -180° / 0%
          </text>

          {/* Time markers along X axis */}
          {[-30, -20, -10, 0].map((sec, idx) => {
            const xPos = padding.left + (idx / 3) * graphWidth;
            return (
              <g key={sec}>
                <line
                  x1={xPos}
                  y1={padding.top + graphHeight}
                  x2={xPos}
                  y2={padding.top + graphHeight + 6}
                  stroke="#475569"
                  strokeWidth="1"
                />
                <text
                  x={xPos}
                  y={padding.top + graphHeight + 18}
                  fill="#64748b"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="JetBrains Mono"
                >
                  {sec === 0 ? 'NOW (T-0)' : `T${sec}s`}
                </text>
              </g>
            );
          })}

          {/* Channel Area Fills */}
          {showThrottle && <path d={throttleArea} fill="url(#throttleGrad)" />}
          {showBrake && <path d={brakeArea} fill="url(#brakeGrad)" />}

          {/* Synchronized Channel Lines */}
          {/* Brake line */}
          {showBrake && (
            <path
              d={brakePath}
              fill="none"
              stroke="#FFB020"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="transition-all duration-100"
            />
          )}

          {/* Throttle line */}
          {showThrottle && (
            <path
              d={throttlePath}
              fill="none"
              stroke="#0052FF"
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="transition-all duration-100"
            />
          )}

          {/* Steering line */}
          {showSteering && (
            <path
              d={steeringPath}
              fill="none"
              stroke="#12C6B3"
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="transition-all duration-100 drop-shadow-[0_0_8px_rgba(18,198,179,0.5)]"
            />
          )}

          {/* Current Live Head Dots */}
          {count > 0 && (
            <g>
              {showSteering && (
                <circle
                  cx={getX(count - 1)}
                  cy={getYSteering(currentPoint.steeringAngle)}
                  r="5"
                  fill="#12C6B3"
                  className="animate-ping"
                />
              )}
              {showThrottle && (
                <circle
                  cx={getX(count - 1)}
                  cy={getYThrottle(currentPoint.throttlePosition)}
                  r="4.5"
                  fill="#0052FF"
                />
              )}
              {showBrake && (
                <circle
                  cx={getX(count - 1)}
                  cy={getYBrake(currentPoint.brakePressure)}
                  r="4.5"
                  fill="#FFB020"
                />
              )}
            </g>
          )}

          {/* Interactive Hover Crosshair */}
          {hoverIndex !== null && telemetry[hoverIndex] && (
            <g>
              <line
                x1={getX(hoverIndex)}
                y1={padding.top}
                x2={getX(hoverIndex)}
                y2={padding.top + graphHeight}
                stroke="#e2e8f0"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <circle
                cx={getX(hoverIndex)}
                cy={getYSteering(telemetry[hoverIndex].steeringAngle)}
                r="5"
                fill="#12C6B3"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <circle
                cx={getX(hoverIndex)}
                cy={getYThrottle(telemetry[hoverIndex].throttlePosition)}
                r="4.5"
                fill="#0052FF"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </g>
          )}
        </svg>

        {/* Dynamic Anomaly Warning Overlay if current telemetry is anomalous */}
        {currentPoint.threatLevel === 'CRITICAL' && (
          <div className="absolute top-6 right-6 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/60 text-rose-300 font-mono text-xs shadow-lg animate-pulse">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>ERRATIC STEERING / THROTTLE OSCILLATION</span>
          </div>
        )}
      </div>

      {/* Footer Legend & Edge Anomaly Threshold Marker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-800/60 text-xs text-slate-400">
        <div className="flex items-center gap-4 text-[11px] font-mono">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-1 bg-[#12C6B3] rounded-full inline-block" />
            Steering (-180°..+180°)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-1 bg-[#0052FF] rounded-full inline-block" />
            Throttle (0..100%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-1 bg-[#FFB020] rounded-full inline-block" />
            Brake (0..120 bar)
          </span>
          <span className="flex items-center gap-1.5 text-rose-400">
            <span className="w-2.5 h-2.5 bg-rose-500/30 border border-rose-500/60 rounded inline-block" />
            Anomaly Threat Zone (&gt;0.65)
          </span>
        </div>

        <div className="text-[11px] font-mono text-slate-500">
          Scrub cursor over graph to inspect individual CAN cycles
        </div>
      </div>
    </div>
  );
};
