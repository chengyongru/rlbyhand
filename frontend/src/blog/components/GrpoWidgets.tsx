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
  seed: number
) {
  g.appendChild(
    rc.line(x1, y1, x2, y2, {
      stroke: color,
      strokeWidth: 2.1,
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

const RAW_WEIGHTS = [1.0, 0.0, 0.0, 0.0, 0.0];
const CENTERED_WEIGHTS = [2.0, -0.5, -0.5, -0.5, -0.5];

export function BaselineCompareSketch() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [withBaseline, setWithBaseline] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWithBaseline((prev) => !prev);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    const g = layerRef.current;
    if (!svg || !g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);

    const zeroY = 148;
    g.appendChild(
      rc.line(54, zeroY, 594, zeroY, {
        stroke: 'rgba(243, 240, 230, 0.42)',
        strokeWidth: 1.7,
        roughness: 1.3,
        seed: 1301,
      })
    );

    const weights = withBaseline ? CENTERED_WEIGHTS : RAW_WEIGHTS;
    const scale = 42;

    weights.forEach((w, idx) => {
      const cx = 114 + idx * 104;
      const barW = 46;
      if (w > 0) {
        const h = Math.round(w * scale);
        g.appendChild(
          rc.rectangle(cx - barW / 2, zeroY - h, barW, h, {
            stroke: green,
            strokeWidth: 1.9,
            fill: 'rgba(130, 214, 169, 0.22)',
            fillStyle: 'hachure',
            hachureGap: 6,
            roughness: 1.4,
            seed: 1310 + idx,
          })
        );
        drawArrow(rc, g, cx + 34, zeroY - 6, cx + 34, zeroY - h + 4, green, 1330 + idx * 2);
      } else if (w < 0) {
        const h = Math.round(Math.abs(w) * scale);
        g.appendChild(
          rc.rectangle(cx - barW / 2, zeroY, barW, h, {
            stroke: coral,
            strokeWidth: 1.9,
            fill: 'rgba(240, 148, 134, 0.2)',
            fillStyle: 'hachure',
            hachureGap: 6,
            roughness: 1.4,
            seed: 1320 + idx,
          })
        );
        drawArrow(rc, g, cx + 34, zeroY + 4, cx + 34, zeroY + h + 8, coral, 1340 + idx * 2);
      } else {
        g.appendChild(
          rc.circle(cx, zeroY, 10, {
            stroke: 'rgba(243, 240, 230, 0.45)',
            fill: 'rgba(243, 240, 230, 0.25)',
            fillStyle: 'solid',
            strokeWidth: 1.5,
            roughness: 1.2,
            seed: 1350 + idx,
          })
        );
      }
    });
  }, [withBaseline]);

  const weights = withBaseline ? CENTERED_WEIGHTS : RAW_WEIGHTS;
  const zeroY = 148;
  const scale = 42;

  return (
    <figure className="blog-figure" style={{ padding: '20px 16px 16px' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 640 256"
        width="100%"
        style={{ display: 'block', maxWidth: 640 }}
        role="img"
        aria-label="减去组内均值基线前后各条采样回答的更新权重对比"
      >
        <g ref={layerRef} style={{ filter: 'url(#chalk-stroke-filter)' }} />

        <text x="320" y="28" textAnchor="middle" fill={withBaseline ? yellow : blue} fontSize="20" className="chalk-title">
          {withBaseline ? '减去均值并标准化后  对的拉高 +2.0，错的主动压低 -0.5' : '原始 REINFORCE  对的权重 +1.0，错的权重全为 0'}
        </text>

        <text x="42" y={zeroY + 6} textAnchor="end" fill="var(--lab-muted)" fontSize="17" className="chalk-title">
          0
        </text>

        {weights.map((w, idx) => {
          const cx = 114 + idx * 104;
          const labelY = w >= 0 ? zeroY - Math.round(w * scale) - 12 : zeroY + Math.round(Math.abs(w) * scale) + 24;
          const color = w > 0 ? green : w < 0 ? coral : 'var(--lab-muted)';
          return (
            <g key={idx}>
              <text x={cx} y={labelY} textAnchor="middle" fill={color} fontSize="18" className="chalk-title">
                {w > 0 ? `+${w.toFixed(1)}` : w.toFixed(1)}
              </text>
              <text x={cx} y="232" textAnchor="middle" fill={idx === 0 ? green : white} fontSize="18" className="chalk-title">
                {idx === 0 ? 'y₁ 答对' : `y${idx + 1} 答错`}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

const GROUP_CASES = [
  {
    title: '难题  5 次只对 1 次  均值 μ = 0.2，标准差 σ = 0.4',
    scores: [1, 0, 0, 0, 0],
    advs: ['+2.0', '-0.5', '-0.5', '-0.5', '-0.5'],
    note: '罕见的正确回答拿到 +2.0 大幅奖励',
  },
  {
    title: '简单题  5 次做对 4 次  均值 μ = 0.8，标准差 σ = 0.4',
    scores: [1, 1, 1, 1, 0],
    advs: ['+0.5', '+0.5', '+0.5', '+0.5', '-2.0'],
    note: '常规答对只温和加 +0.5，偶发失误重点扣 -2.0',
  },
  {
    title: '全错题  5 次全得 0 分  均值 μ = 0.0，标准差 σ = 0.0',
    scores: [0, 0, 0, 0, 0],
    advs: ['0.0', '0.0', '0.0', '0.0', '0.0'],
    note: '组内没有高低之分，优势全为 0，这一步不更新',
  },
];

export function GroupAdvantageSketch() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [caseIdx, setCaseIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCaseIdx((prev) => (prev + 1) % GROUP_CASES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    const g = layerRef.current;
    if (!svg || !g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);

    const current = GROUP_CASES[caseIdx];

    current.scores.forEach((s, idx) => {
      const x = 36 + idx * 116;
      const stroke = current.advs[idx].startsWith('+')
        ? green
        : current.advs[idx].startsWith('-')
          ? coral
          : 'rgba(243, 240, 230, 0.35)';

      g.appendChild(
        rc.rectangle(x, 56, 100, 52, {
          stroke: s === 1 ? blue : 'rgba(243, 240, 230, 0.45)',
          strokeWidth: 1.8,
          roughness: 1.5,
          seed: 1410 + caseIdx * 10 + idx,
        })
      );

      drawArrow(rc, g, x + 50, 114, x + 50, 146, 'rgba(243, 240, 230, 0.45)', 1440 + idx * 2);

      g.appendChild(
        rc.rectangle(x, 152, 100, 54, {
          stroke,
          strokeWidth: 2.0,
          fill: stroke === green ? 'rgba(130, 214, 169, 0.14)' : stroke === coral ? 'rgba(240, 148, 134, 0.14)' : 'none',
          fillStyle: 'hachure',
          hachureGap: 8,
          roughness: 1.5,
          seed: 1470 + caseIdx * 10 + idx,
        })
      );
    });
  }, [caseIdx]);

  const current = GROUP_CASES[caseIdx];

  return (
    <figure className="blog-figure" style={{ padding: '20px 16px 16px' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 640 256"
        width="100%"
        style={{ display: 'block', maxWidth: 640 }}
        role="img"
        aria-label="不同难度题目下组内标准化优势分配示意图"
      >
        <g ref={layerRef} style={{ filter: 'url(#chalk-stroke-filter)' }} />

        <text x="320" y="28" textAnchor="middle" fill={yellow} fontSize="19" className="chalk-title">
          {current.title}
        </text>

        {current.scores.map((s, idx) => {
          const cx = 86 + idx * 116;
          const adv = current.advs[idx];
          const advColor = adv.startsWith('+') ? green : adv.startsWith('-') ? coral : 'var(--lab-muted)';
          return (
            <g key={idx}>
              <text x={cx} y="89" textAnchor="middle" fill={s === 1 ? blue : white} fontSize="19" className="chalk-title">
                R = {s}
              </text>
              <text x={cx} y="186" textAnchor="middle" fill={advColor} fontSize="21" className="chalk-title">
                A = {adv}
              </text>
            </g>
          );
        })}

        <text x="320" y="238" textAnchor="middle" fill={white} fontSize="18" className="chalk-title">
          {current.note}
        </text>
      </svg>
    </figure>
  );
}
