import { useEffect, useRef, useState } from 'react';
import rough from 'roughjs';
import { CHALK_COLORS } from '../types';

const { white, yellow, blue, green, coral } = CHALK_COLORS;

function drawArrow(
  rc: ReturnType<typeof rough.svg>,
  g: SVGGElement,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  seed: number,
  dashed = false
) {
  g.appendChild(
    rc.line(x1, y1, x2, y2, {
      stroke: color,
      strokeWidth: 2.1,
      strokeLineDash: dashed ? [5, 4] : undefined,
      roughness: 1.4,
      seed,
    })
  );
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const headLen = 10;
  const a1 = angle - 0.45;
  const a2 = angle + 0.45;
  g.appendChild(
    rc.linearPath(
      [
        [x2 - headLen * Math.cos(a1), y2 - headLen * Math.sin(a1)],
        [x2, y2],
        [x2 - headLen * Math.cos(a2), y2 - headLen * Math.sin(a2)],
      ],
      { stroke: color, strokeWidth: 2.0, roughness: 1.2, seed: seed + 1 }
    )
  );
}

const TOKENS = [
  { text: '3', prob: '0.40', logp: '-0.92' },
  { text: '*', prob: '0.50', logp: '-0.69' },
  { text: '7', prob: '0.60', logp: '-0.51' },
  { text: '+', prob: '0.80', logp: '-0.22' },
  { text: '12', prob: '0.90', logp: '-0.11' },
];

export function TokenLogProbSketch() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [mode, setMode] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMode((prev) => (prev + 1) % 2);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    const g = layerRef.current;
    if (!svg || !g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);

    const startX = 36;
    const boxW = 78;
    const gap = 44;
    const boxY = 38;
    const boxH = 48;

    TOKENS.forEach((_, idx) => {
      const x = startX + idx * (boxW + gap);
      g.appendChild(
        rc.rectangle(x, boxY, boxW, boxH, {
          stroke: idx === 0 ? blue : white,
          strokeWidth: 2.0,
          fill: 'rgba(243, 240, 230, 0.05)',
          fillStyle: 'hachure',
          hachureGap: 10,
          roughness: 1.6,
          seed: 1100 + idx,
        })
      );
      if (idx < TOKENS.length - 1) {
        drawArrow(rc, g, x + boxW + 6, boxY + boxH / 2, x + boxW + gap - 6, boxY + boxH / 2, 'rgba(243, 240, 230, 0.5)', 1120 + idx * 2);
      }
    });

    g.appendChild(
      rc.line(36, 152, 604, 152, {
        stroke: 'rgba(243, 240, 230, 0.22)',
        strokeWidth: 1.4,
        strokeLineDash: [6, 5],
        roughness: 1.3,
        seed: 1140,
      })
    );

    const activeY = mode === 0 ? 114 : 176;
    const activeColor = mode === 0 ? yellow : green;
    g.appendChild(
      rc.rectangle(26, activeY, 588, 48, {
        stroke: activeColor,
        strokeWidth: 1.8,
        roughness: 1.5,
        seed: 1150 + mode,
      })
    );
  }, [mode]);

  const startX = 36;
  const boxW = 78;
  const gap = 44;

  return (
    <figure className="blog-figure" style={{ padding: '20px 16px 16px' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 640 244"
        width="100%"
        style={{ display: 'block', maxWidth: 640 }}
        role="img"
        aria-label="语言模型逐词生成概率连乘与取对数变为连加示意图"
      >
        <g ref={layerRef} style={{ filter: 'url(#chalk-stroke-filter)' }} />

        <text x="320" y="22" textAnchor="middle" fill="var(--lab-muted)" fontSize="17" className="chalk-title">
          模型逐个吐出 token，每一步都由 softmax 给出概率
        </text>

        {TOKENS.map((tok, idx) => {
          const cx = startX + idx * (boxW + gap) + boxW / 2;
          return (
            <text key={tok.text} x={cx} y="70" textAnchor="middle" fill={idx === 0 ? blue : white} fontSize="24" className="chalk-title">
              {tok.text}
            </text>
          );
        })}

        <text
          x="320"
          y="145"
          textAnchor="middle"
          fill={mode === 0 ? yellow : 'rgba(243, 240, 230, 0.5)'}
          fontSize="19"
          className="chalk-title"
          style={{ transition: 'fill 300ms ease' }}
        >
          P(y | x) = 0.40 × 0.50 × 0.60 × 0.80 × 0.90 = 0.0864
        </text>

        <text
          x="320"
          y="207"
          textAnchor="middle"
          fill={mode === 1 ? green : 'rgba(243, 240, 230, 0.5)'}
          fontSize="19"
          className="chalk-title"
          style={{ transition: 'fill 300ms ease' }}
        >
          log P(y | x) = -0.92 - 0.69 - 0.51 - 0.22 - 0.11 = -2.45
        </text>
      </svg>
    </figure>
  );
}

const SAMPLES = [
  { expr: '3 * 7 + 12 = 33', reward: 1, before: 0.12, after: 0.24 },
  { expr: '12 * 3 - 7 = 29', reward: 0, before: 0.34, after: 0.28 },
  { expr: '(12 - 7) * 3 = 15', reward: 0, before: 0.30, after: 0.24 },
  { expr: '7 * 3 + 12 = 33', reward: 1, before: 0.08, after: 0.16 },
];

export function ReinforceUpdateSketch() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setUpdated((prev) => !prev);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    const g = layerRef.current;
    if (!svg || !g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);

    const barStartX = 282;
    const maxBarW = 220;

    g.appendChild(
      rc.line(barStartX, 46, barStartX, 244, {
        stroke: 'rgba(243, 240, 230, 0.36)',
        strokeWidth: 1.6,
        roughness: 1.3,
        seed: 1201,
      })
    );

    SAMPLES.forEach((item, idx) => {
      const y = 60 + idx * 48;
      const val = updated ? item.after : item.before;
      const barW = Math.round((val / 0.4) * maxBarW);
      const color = item.reward === 1 ? green : coral;

      g.appendChild(
        rc.rectangle(barStartX + 4, y, barW, 24, {
          stroke: color,
          strokeWidth: 1.8,
          fill: item.reward === 1 ? 'rgba(130, 214, 169, 0.22)' : 'rgba(240, 148, 134, 0.14)',
          fillStyle: 'hachure',
          hachureGap: 6,
          roughness: 1.4,
          seed: 1210 + idx * 5 + (updated ? 1 : 0),
        })
      );

      if (updated && item.reward === 1) {
        const beforeW = Math.round((item.before / 0.4) * maxBarW);
        drawArrow(rc, g, barStartX + beforeW + 8, y + 12, barStartX + barW + 2, y + 12, yellow, 1250 + idx * 2);
      }
    });
  }, [updated]);

  const barStartX = 282;
  const maxBarW = 220;

  return (
    <figure className="blog-figure" style={{ padding: '20px 16px 16px' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 640 264"
        width="100%"
        style={{ display: 'block', maxWidth: 640 }}
        role="img"
        aria-label="REINFORCE 根据裁判得分拉高正确答案采样概率示意图"
      >
        <g ref={layerRef} style={{ filter: 'url(#chalk-stroke-filter)' }} />

        <text x="148" y="28" textAnchor="middle" fill="var(--lab-muted)" fontSize="17" className="chalk-title">
          采样到的回答与得分
        </text>
        <text x="412" y="28" textAnchor="middle" fill={updated ? yellow : blue} fontSize="18" className="chalk-title">
          {updated ? '更新后  R = 1 的概率被拉高' : '更新前  各条回答的采样概率'}
        </text>

        {SAMPLES.map((item, idx) => {
          const y = 78 + idx * 48;
          const val = updated ? item.after : item.before;
          const barW = Math.round((val / 0.4) * maxBarW);
          const color = item.reward === 1 ? green : coral;

          return (
            <g key={item.expr}>
              <text x="20" y={y} textAnchor="start" fill={white} fontSize="18" className="chalk-title">
                {item.expr}
              </text>
              <text x="224" y={y} textAnchor="start" fill={color} fontSize="18" className="chalk-title">
                R = {item.reward}
              </text>
              <text x={barStartX + barW + 14} y={y} textAnchor="start" fill={color} fontSize="17" className="chalk-title">
                {updated && item.reward === 1 ? `${val.toFixed(2)}  拉高` : updated ? `${val.toFixed(2)}  乘 0 不推` : val.toFixed(2)}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
