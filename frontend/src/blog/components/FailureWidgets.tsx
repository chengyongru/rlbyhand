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
      strokeWidth: 2.0,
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

export function RewardHackingSketch() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [highlightBug, setHighlightBug] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHighlightBug((prev) => !prev);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    const g = layerRef.current;
    if (!svg || !g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);

    drawArrow(rc, g, 56, 208, 376, 208, 'rgba(243, 240, 230, 0.42)', 1701);
    drawArrow(rc, g, 66, 218, 66, 42, 'rgba(243, 240, 230, 0.42)', 1703);

    const rewardCurve: [number, number][] = [
      [78, 186],
      [136, 166],
      [196, 128],
      [256, 86],
      [318, 64],
      [358, 58],
    ];
    g.appendChild(
      rc.curve(rewardCurve, {
        stroke: yellow,
        strokeWidth: 2.6,
        roughness: 1.3,
        seed: 1710,
      })
    );

    const strictCurve: [number, number][] = [
      [78, 184],
      [136, 178],
      [196, 194],
      [256, 202],
      [318, 204],
      [358, 204],
    ];
    g.appendChild(
      rc.curve(strictCurve, {
        stroke: coral,
        strokeWidth: 2.6,
        roughness: 1.3,
        seed: 1714,
      })
    );

    g.appendChild(
      rc.rectangle(402, 50, 214, 158, {
        stroke: highlightBug ? coral : 'rgba(243, 240, 230, 0.4)',
        strokeWidth: 2.0,
        fill: highlightBug ? 'rgba(240, 148, 134, 0.12)' : 'rgba(243, 240, 230, 0.04)',
        fillStyle: 'hachure',
        hachureGap: 9,
        roughness: 1.6,
        seed: 1720 + (highlightBug ? 1 : 0),
      })
    );
  }, [highlightBug]);

  return (
    <figure className="blog-figure" style={{ padding: '20px 16px 16px' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 640 252"
        width="100%"
        style={{ display: 'block', maxWidth: 640 }}
        role="img"
        aria-label="奖励漏洞导致裁判均分上升但严格正确率归零的示意图"
      >
        <g ref={layerRef} style={{ filter: 'url(#chalk-stroke-filter)' }} />

        <text x="216" y="28" textAnchor="middle" fill={white} fontSize="19" className="chalk-title">
          分数一路猛涨，真实正确率却趴在谷底
        </text>

        <text x="292" y="54" textAnchor="start" fill={yellow} fontSize="18" className="chalk-title">
          宽松裁判均分
        </text>
        <text x="272" y="192" textAnchor="start" fill={coral} fontSize="18" className="chalk-title">
          严格正确率
        </text>
        <text x="220" y="236" textAnchor="middle" fill="var(--lab-muted)" fontSize="17" className="chalk-title">
          训练步数
        </text>

        <text x="509" y="82" textAnchor="middle" fill={blue} fontSize="18" className="chalk-title">
          题目  [2, 8, 9] 凑 7
        </text>
        <text x="509" y="118" textAnchor="middle" fill={white} fontSize="20" className="chalk-title">
          模型回答  9 - 2
        </text>
        <text x="509" y="154" textAnchor="middle" fill={yellow} fontSize="18" className="chalk-title">
          漏检数字个数  判分 1.1
        </text>
        <text x="509" y="188" textAnchor="middle" fill={coral} fontSize="18" className="chalk-title">
          偷丢了 8  严格判分 0
        </text>
      </svg>
    </figure>
  );
}

const HEALTHY_PROBS = [0.32, 0.26, 0.22, 0.20];
const COLLAPSED_PROBS = [0.97, 0.01, 0.01, 0.01];
const CANDIDATES = ['3*7+12', '12*3-7', '(12-7)*3', '7+12+3'];

export function EntropyCollapseSketch() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCollapsed((prev) => !prev);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    const g = layerRef.current;
    if (!svg || !g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);

    const baseY = 198;
    g.appendChild(
      rc.line(54, baseY, 586, baseY, {
        stroke: 'rgba(243, 240, 230, 0.42)',
        strokeWidth: 1.7,
        roughness: 1.3,
        seed: 1801,
      })
    );

    const probs = collapsed ? COLLAPSED_PROBS : HEALTHY_PROBS;
    probs.forEach((p, idx) => {
      const x = 92 + idx * 126;
      const barH = Math.max(6, Math.round(p * 136));
      const color = collapsed ? coral : idx === 0 ? green : blue;
      g.appendChild(
        rc.rectangle(x, baseY - barH, 68, barH, {
          stroke: color,
          strokeWidth: 1.9,
          fill: collapsed ? 'rgba(240, 148, 134, 0.2)' : 'rgba(138, 198, 242, 0.18)',
          fillStyle: 'hachure',
          hachureGap: 6,
          roughness: 1.4,
          seed: 1810 + idx + (collapsed ? 10 : 0),
        })
      );
    });
  }, [collapsed]);

  const probs = collapsed ? COLLAPSED_PROBS : HEALTHY_PROBS;
  const baseY = 198;

  return (
    <figure className="blog-figure" style={{ padding: '20px 16px 16px' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 640 256"
        width="100%"
        style={{ display: 'block', maxWidth: 640 }}
        role="img"
        aria-label="健康探索分布与熵坍缩复读机分布的对比示意图"
      >
        <g ref={layerRef} style={{ filter: 'url(#chalk-stroke-filter)' }} />

        <text x="320" y="28" textAnchor="middle" fill={collapsed ? coral : green} fontSize="20" className="chalk-title">
          {collapsed ? '熵坍缩 (H ≈ 0.17)  几乎只吐同一句，组内同分停止学习' : '健康探索 (H ≈ 1.37)  采样出不同尝试，有对有错持续进化'}
        </text>

        {probs.map((p, idx) => {
          const cx = 126 + idx * 126;
          const barH = Math.max(6, Math.round(p * 136));
          const color = collapsed ? coral : idx === 0 ? green : blue;
          return (
            <g key={CANDIDATES[idx]}>
              <text x={cx} y={baseY - barH - 10} textAnchor="middle" fill={color} fontSize="18" className="chalk-title">
                {p.toFixed(2)}
              </text>
              <text x={cx} y="228" textAnchor="middle" fill={white} fontSize="18" className="chalk-title">
                {CANDIDATES[idx]}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
