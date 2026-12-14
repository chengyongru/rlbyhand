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
      strokeWidth: 2.0,
      strokeLineDash: dashed ? [6, 5] : undefined,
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

function rToX(r: number): number {
  return 80 + ((r - 0.4) / 1.2) * 480;
}

export function PpoClipSketch() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [posAdv, setPosAdv] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPosAdv((prev) => !prev);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    const g = layerRef.current;
    if (!svg || !g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);

    drawArrow(rc, g, 66, 214, 582, 214, 'rgba(243, 240, 230, 0.42)', 1501);
    drawArrow(rc, g, 80, 224, 80, 38, 'rgba(243, 240, 230, 0.42)', 1503);

    const x08 = rToX(0.8);
    const x10 = rToX(1.0);
    const x12 = rToX(1.2);

    g.appendChild(
      rc.rectangle(x08, 46, x12 - x08, 168, {
        stroke: 'none',
        fill: 'rgba(242, 217, 132, 0.08)',
        fillStyle: 'solid',
        roughness: 1.0,
        seed: 1508,
      })
    );

    [x08, x10, x12].forEach((xv, idx) => {
      g.appendChild(
        rc.line(xv, 46, xv, 214, {
          stroke: idx === 1 ? 'rgba(243, 240, 230, 0.22)' : 'rgba(242, 217, 132, 0.42)',
          strokeWidth: 1.4,
          strokeLineDash: [5, 5],
          roughness: 1.2,
          seed: 1510 + idx,
        })
      );
    });

    if (posAdv) {
      const valToY = (v: number) => 202 - ((v - 0.6) / 2.8) * 150;
      g.appendChild(
        rc.line(rToX(0.45), valToY(0.9), rToX(1.55), valToY(3.1), {
          stroke: 'rgba(243, 240, 230, 0.26)',
          strokeWidth: 1.6,
          strokeLineDash: [6, 5],
          roughness: 1.3,
          seed: 1520,
        })
      );
      g.appendChild(
        rc.linearPath(
          [
            [rToX(0.45), valToY(0.9)],
            [x12, valToY(2.4)],
            [rToX(1.55), valToY(2.4)],
          ],
          { stroke: green, strokeWidth: 2.8, roughness: 1.3, seed: 1522 }
        )
      );
      g.appendChild(
        rc.circle(x10, valToY(2.0), 10, {
          stroke: yellow,
          fill: yellow,
          fillStyle: 'solid',
          roughness: 1.2,
          seed: 1524,
        })
      );
    } else {
      const valToY = (v: number) => 56 - ((v + 0.6) / 2.8) * -150;
      g.appendChild(
        rc.line(rToX(0.45), valToY(-0.9), rToX(1.55), valToY(-3.1), {
          stroke: 'rgba(243, 240, 230, 0.26)',
          strokeWidth: 1.6,
          strokeLineDash: [6, 5],
          roughness: 1.3,
          seed: 1530,
        })
      );
      g.appendChild(
        rc.linearPath(
          [
            [rToX(0.45), valToY(-1.6)],
            [x08, valToY(-1.6)],
            [rToX(1.55), valToY(-3.1)],
          ],
          { stroke: coral, strokeWidth: 2.8, roughness: 1.3, seed: 1532 }
        )
      );
      g.appendChild(
        rc.circle(x10, valToY(-2.0), 10, {
          stroke: yellow,
          fill: yellow,
          fillStyle: 'solid',
          roughness: 1.2,
          seed: 1534,
        })
      );
    }
  }, [posAdv]);

  const x08 = rToX(0.8);
  const x10 = rToX(1.0);
  const x12 = rToX(1.2);

  return (
    <figure className="blog-figure" style={{ padding: '20px 16px 16px' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 640 262"
        width="100%"
        style={{ display: 'block', maxWidth: 640 }}
        role="img"
        aria-label="PPO 裁剪目标函数在正负优势下的封顶效果示意图"
      >
        <g ref={layerRef} style={{ filter: 'url(#chalk-stroke-filter)' }} />

        <text x="320" y="26" textAnchor="middle" fill={posAdv ? green : coral} fontSize="20" className="chalk-title">
          {posAdv ? '优势 A = +2.0 > 0  比率涨到 1.2 后封顶，梯度归零' : '优势 A = -2.0 < 0  比率降到 0.8 后封顶，不再继续打压'}
        </text>

        <text x="68" y="42" textAnchor="end" fill={white} fontSize="17" className="chalk-title">
          目标值
        </text>
        <text x="592" y="220" textAnchor="start" fill={white} fontSize="18" className="chalk-title">
          r_t
        </text>

        <text x={x08} y="238" textAnchor="middle" fill={yellow} fontSize="17" className="chalk-title">
          0.8
        </text>
        <text x={x10} y="238" textAnchor="middle" fill="var(--lab-muted)" fontSize="17" className="chalk-title">
          1.0
        </text>
        <text x={x12} y="238" textAnchor="middle" fill={yellow} fontSize="17" className="chalk-title">
          1.2
        </text>

        {posAdv ? (
          <text x="488" y="128" textAnchor="middle" fill={green} fontSize="18" className="chalk-title">
            平顶区间  停止继续推高
          </text>
        ) : (
          <text x="160" y="132" textAnchor="middle" fill={coral} fontSize="18" className="chalk-title">
            平顶区间  停止打压
          </text>
        )}
      </svg>
    </figure>
  );
}

export function KlAnchorSketch() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [withKl, setWithKl] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setWithKl((prev) => !prev);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    const g = layerRef.current;
    if (!svg || !g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);

    g.appendChild(
      rc.ellipse(210, 146, 236, 134, {
        stroke: 'rgba(130, 214, 169, 0.35)',
        strokeWidth: 1.6,
        strokeLineDash: [7, 5],
        roughness: 1.5,
        seed: 1601,
      })
    );

    g.appendChild(
      rc.ellipse(518, 136, 170, 118, {
        stroke: 'rgba(240, 148, 134, 0.38)',
        strokeWidth: 1.6,
        strokeLineDash: [6, 5],
        roughness: 1.5,
        seed: 1603,
      })
    );

    g.appendChild(
      rc.circle(164, 152, 14, {
        stroke: blue,
        fill: blue,
        fillStyle: 'solid',
        roughness: 1.2,
        seed: 1605,
      })
    );

    if (withKl) {
      const pts: [number, number][] = [
        [164, 152],
        [204, 136],
        [242, 124],
        [278, 118],
      ];
      for (let i = 1; i < pts.length; i += 1) {
        drawArrow(rc, g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], green, 1610 + i * 2);
      }
      g.appendChild(
        rc.circle(278, 118, 13, {
          stroke: green,
          fill: green,
          fillStyle: 'solid',
          roughness: 1.2,
          seed: 1620,
        })
      );
      drawArrow(rc, g, 272, 124, 176, 148, yellow, 1624, true);
    } else {
      const pts: [number, number][] = [
        [164, 152],
        [250, 132],
        [366, 122],
        [496, 128],
      ];
      for (let i = 1; i < pts.length; i += 1) {
        drawArrow(rc, g, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], coral, 1630 + i * 2);
      }
      g.appendChild(
        rc.circle(496, 128, 13, {
          stroke: coral,
          fill: coral,
          fillStyle: 'solid',
          roughness: 1.2,
          seed: 1640,
        })
      );
    }
  }, [withKl]);

  return (
    <figure className="blog-figure" style={{ padding: '20px 16px 16px' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 640 246"
        width="100%"
        style={{ display: 'block', maxWidth: 640 }}
        role="img"
        aria-label="KL 散度惩罚将策略约束在参考底模合理语言区域内的示意图"
      >
        <g ref={layerRef} style={{ filter: 'url(#chalk-stroke-filter)' }} />

        <text x="320" y="28" textAnchor="middle" fill={withKl ? green : coral} fontSize="20" className="chalk-title">
          {withKl ? '加上 KL 惩罚 (β > 0)  提分同时被底模牵引在正常语言区' : '无 KL 惩罚 (β = 0)  多轮累积漂移，容易跑偏到乱码或病态区'}
        </text>

        <text x="164" y="182" textAnchor="middle" fill={blue} fontSize="18" className="chalk-title">
          参考底模 P_ref
        </text>
        <text x="210" y="228" textAnchor="middle" fill={green} fontSize="17" className="chalk-title">
          正常语言表达范围
        </text>
        <text x="518" y="218" textAnchor="middle" fill={coral} fontSize="17" className="chalk-title">
          语言退化与畸形捷径区
        </text>

        {withKl && (
          <text x="242" y="164" textAnchor="middle" fill={yellow} fontSize="17" className="chalk-title">
            KL 拉力
          </text>
        )}
      </svg>
    </figure>
  );
}
