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

export function DpoPipelineSketch() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [focusDpo, setFocusDpo] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setFocusDpo((prev) => !prev);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    const g = layerRef.current;
    if (!svg || !g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);

    const topColor = focusDpo ? 'rgba(243, 240, 230, 0.3)' : coral;
    g.appendChild(
      rc.rectangle(28, 46, 156, 52, {
        stroke: topColor,
        strokeWidth: 1.8,
        roughness: 1.5,
        seed: 1901,
      })
    );
    drawArrow(rc, g, 190, 72, 230, 72, topColor, 1903);
    g.appendChild(
      rc.rectangle(236, 46, 168, 52, {
        stroke: topColor,
        strokeWidth: 1.8,
        roughness: 1.5,
        seed: 1905,
      })
    );
    drawArrow(rc, g, 410, 72, 450, 72, topColor, 1907);
    g.appendChild(
      rc.rectangle(456, 46, 156, 52, {
        stroke: topColor,
        strokeWidth: 1.8,
        roughness: 1.5,
        seed: 1909,
      })
    );

    const botColor = focusDpo ? green : 'rgba(243, 240, 230, 0.3)';
    g.appendChild(
      rc.rectangle(28, 154, 156, 56, {
        stroke: botColor,
        strokeWidth: 2.1,
        fill: focusDpo ? 'rgba(130, 214, 169, 0.12)' : 'none',
        fillStyle: 'hachure',
        hachureGap: 8,
        roughness: 1.5,
        seed: 1911,
      })
    );
    drawArrow(rc, g, 190, 182, 256, 182, botColor, 1913);
    g.appendChild(
      rc.rectangle(262, 154, 350, 56, {
        stroke: botColor,
        strokeWidth: 2.1,
        fill: focusDpo ? 'rgba(130, 214, 169, 0.14)' : 'none',
        fillStyle: 'hachure',
        hachureGap: 8,
        roughness: 1.5,
        seed: 1915,
      })
    );

    g.appendChild(
      rc.line(316, 134, 412, 134, {
        stroke: coral,
        strokeWidth: 2.2,
        roughness: 1.4,
        seed: 1920,
      })
    );
  }, [focusDpo]);

  return (
    <figure className="blog-figure" style={{ padding: '20px 16px 16px' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 640 244"
        width="100%"
        style={{ display: 'block', maxWidth: 640 }}
        role="img"
        aria-label="传统两阶段 RLHF 与一步直达的离线 DPO 流程对比示意图"
      >
        <g ref={layerRef} style={{ filter: 'url(#chalk-stroke-filter)' }} />

        <text x="320" y="26" textAnchor="middle" fill={focusDpo ? green : coral} fontSize="19" className="chalk-title">
          {focusDpo ? 'DPO 路线  跳过奖励模型与在线采样，直接优化对数概率差' : '传统两阶段 RLHF  先拟合奖励模型，再跑在线采样更新'}
        </text>

        <text x="106" y="79" textAnchor="middle" fill={white} fontSize="18" className="chalk-title">
          偏好对 (y_w, y_l)
        </text>
        <text x="320" y="79" textAnchor="middle" fill={white} fontSize="18" className="chalk-title">
          训练奖励模型 r_φ
        </text>
        <text x="534" y="79" textAnchor="middle" fill={white} fontSize="18" className="chalk-title">
          在线采样 + PPO
        </text>

        <text x="364" y="139" textAnchor="middle" fill={yellow} fontSize="17" className="chalk-title">
          log Z(x) 相减抵消
        </text>

        <text x="106" y="189" textAnchor="middle" fill={white} fontSize="18" className="chalk-title">
          偏好对 (y_w, y_l)
        </text>
        <text x="437" y="189" textAnchor="middle" fill={focusDpo ? green : white} fontSize="19" className="chalk-title">
          直接拉大 log(P_θ / P_ref) 在好坏回答上的差值
        </text>
      </svg>
    </figure>
  );
}

export function OnlineVsOfflineSketch() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const layerRef = useRef<SVGGElement | null>(null);
  const [showOnline, setShowOnline] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setShowOnline((prev) => !prev);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    const g = layerRef.current;
    if (!svg || !g) return;
    while (g.firstChild) g.removeChild(g.firstChild);
    const rc = rough.svg(svg);

    const leftColor = showOnline ? 'rgba(243, 240, 230, 0.28)' : blue;
    g.appendChild(
      rc.rectangle(34, 58, 252, 146, {
        stroke: leftColor,
        strokeWidth: 1.9,
        strokeLineDash: [6, 5],
        roughness: 1.5,
        seed: 2001,
      })
    );
    g.appendChild(
      rc.rectangle(64, 88, 192, 42, {
        stroke: leftColor,
        strokeWidth: 1.7,
        roughness: 1.4,
        seed: 2003,
      })
    );
    drawArrow(rc, g, 160, 134, 160, 160, leftColor, 2005);

    const rightColor = showOnline ? green : 'rgba(243, 240, 230, 0.28)';
    g.appendChild(
      rc.rectangle(346, 58, 260, 146, {
        stroke: rightColor,
        strokeWidth: 1.9,
        roughness: 1.5,
        seed: 2011,
      })
    );
    drawArrow(rc, g, 428, 104, 520, 104, rightColor, 2013);
    drawArrow(rc, g, 536, 122, 536, 162, rightColor, 2015);
    drawArrow(rc, g, 516, 174, 428, 174, rightColor, 2017);
    drawArrow(rc, g, 412, 160, 412, 122, rightColor, 2019);
  }, [showOnline]);

  return (
    <figure className="blog-figure" style={{ padding: '20px 16px 16px' }}>
      <svg
        ref={svgRef}
        viewBox="0 0 640 244"
        width="100%"
        style={{ display: 'block', maxWidth: 640 }}
        role="img"
        aria-label="离线 DPO 固定数据集学习与在线 GRPO 闭环探索对比示意图"
      >
        <g ref={layerRef} style={{ filter: 'url(#chalk-stroke-filter)' }} />

        <text x="320" y="28" textAnchor="middle" fill={showOnline ? green : blue} fontSize="19" className="chalk-title">
          {showOnline ? '在线 RL (GRPO / PPO)  每步用最新模型采样，不断试出新解法' : '离线 DPO  只在事先录好的固定对子上学，轻量但不主动探索'}
        </text>

        <text x="160" y="115" textAnchor="middle" fill={white} fontSize="18" className="chalk-title">
          事先冻住的偏好数据集
        </text>
        <text x="160" y="186" textAnchor="middle" fill={showOnline ? 'var(--lab-muted)' : blue} fontSize="18" className="chalk-title">
          单向更新模型 P_θ
        </text>

        <text x="412" y="108" textAnchor="middle" fill={white} fontSize="17" className="chalk-title">
          新模型采样
        </text>
        <text x="542" y="108" textAnchor="middle" fill={yellow} fontSize="17" className="chalk-title">
          裁判现场判分
        </text>
        <text x="542" y="182" textAnchor="middle" fill={green} fontSize="17" className="chalk-title">
          计算组内优势
        </text>
        <text x="412" y="182" textAnchor="middle" fill={white} fontSize="17" className="chalk-title">
          更新参数 θ
        </text>
      </svg>
    </figure>
  );
}
