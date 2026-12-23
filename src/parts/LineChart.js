import React, { useState } from "react";
import { date } from "../lib/format";
import { useWidth } from "../lib/hooks";

function ticksFor(lo, hi) {
  const raw = (hi - lo) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw * 0.85);
  const ticks = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks.push(Math.abs(t) < step / 1e6 ? 0 : t);
  return ticks;
}

const nearest = (points, time) => points.reduce((best, p) => (Math.abs(p[0] - time) < Math.abs(best[0] - time) ? p : best));

// series: [{ name, points: [[time, value]] }], all on one axis
export default function LineChart({ series, format, label, zero }) {
  const [ref, width] = useWidth();
  const [time, setTime] = useState(null);
  const height = width < 600 ? 260 : 360;
  const all = series.flatMap((s) => s.points);
  const values = all.map((p) => p[1]);
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  const pad = (hi - lo || Math.abs(hi) || 1) * 0.06;
  lo -= pad;
  hi += pad;
  const t0 = Math.min(...all.map((p) => p[0]));
  const t1 = Math.max(...all.map((p) => p[0]));
  const ticks = ticksFor(lo, hi);
  const left = Math.max(...ticks.map((t) => format(t).length)) * 7.4 + 12;
  const x = (t) => left + ((t - t0) / (t1 - t0)) * (width - left - 8);
  const y = (v) => 10 + ((hi - v) / (hi - lo)) * (height - 40);
  const oneDay = t1 - t0 < 1.5 * 864e5;
  const stamp = (t) => (oneDay ? new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : date(t, t1 - t0 > 200 * 864e5 ? { month: "short", year: "numeric" } : { day: "numeric", month: "short" }));
  const count = width < 600 ? 3 : 5;
  const marks = time == null ? [] : series.map((s) => nearest(s.points, time));

  return (
    <div className="chart" ref={ref} style={{ minHeight: height }}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={label}
          onPointerMove={(e) => {
            const at = e.clientX - e.currentTarget.getBoundingClientRect().left;
            setTime(t0 + (Math.max(0, Math.min(width - left - 8, at - left)) / (width - left - 8)) * (t1 - t0));
          }}
          onPointerLeave={() => setTime(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line className={zero && t === 0 ? "axis" : "grid"} x1={left} x2={width} y1={y(t)} y2={y(t)} />
              <text x={left - 10} y={y(t) + 4} textAnchor="end">{format(t)}</text>
            </g>
          ))}
          {Array.from({ length: count }, (_, i) => t0 + ((t1 - t0) * i) / (count - 1)).map((t, i) => (
            <text key={t} x={x(t)} y={height - 4} textAnchor={i === 0 ? "start" : i === count - 1 ? "end" : "middle"}>{stamp(t)}</text>
          ))}
          {series.map((s, i) => (
            <path key={s.name} className={`line s${i}`} d={s.points.map((p, k) => `${k ? "L" : "M"}${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join("")} />
          ))}
          {marks.length > 0 && <line className="axis" x1={x(marks[0][0])} x2={x(marks[0][0])} y1="10" y2={height - 30} />}
          {marks.map((m, i) => <circle key={i} className={`dot s${i}`} cx={x(m[0])} cy={y(m[1])} r="5" />)}
        </svg>
      )}
      {marks.length > 0 && (
        <div className="tip" style={x(marks[0][0]) > width / 2 ? { right: width - x(marks[0][0]) + 12 } : { left: x(marks[0][0]) + 12 }}>
          <span>{date(marks[0][0])}{oneDay ? `, ${stamp(marks[0][0])}` : ""}</span>
          {marks.map((m, i) => <b key={i}>{series.length > 1 ? `${series[i].name} ` : ""}{format(m[1])}</b>)}
        </div>
      )}
    </div>
  );
}
