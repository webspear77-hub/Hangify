import React, { useEffect, useRef, useState, useCallback } from 'react';
import { sound } from '../../utils/sound';

export type RopeType = 
  | 'thread' 
  | 'leather' 
  | 'gold-chain' 
  | 'silver-chain' 
  | 'neon' 
  | 'spider-thread' 
  | 'cotton' 
  | 'crystal' 
  | 'custom';

interface Point {
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  pinned: boolean;
}

interface HangingCharmPhysicsProps {
  ropeLength?: number;
  segments?: number;
  ropeType?: RopeType;
  anchorXOffset?: number;
  className?: string;
  renderCharm?: (angle: number, isDragging: boolean) => React.ReactNode;
  initialSwing?: number;
  interactive?: boolean;
}

export const HangingCharmPhysics: React.FC<HangingCharmPhysicsProps> = ({
  ropeLength = 260,
  segments = 14,
  ropeType = 'thread',
  anchorXOffset = 0,
  className = '',
  renderCharm,
  initialSwing = 40,
  interactive = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<Point[]>([]);
  const isDraggingRef = useRef(false);
  const dragPointRef = useRef<{ x: number; y: number } | null>(null);
  const [charmTransform, setCharmTransform] = useState({ x: 0, y: 0, angle: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const animationFrameRef = useRef<number | null>(null);
  const lastMousePosRef = useRef<{ x: number; y: number; time: number } | null>(null);

  // Physics properties by rope type
  const getPhysicsParams = (type: RopeType) => {
    switch (type) {
      case 'leather':
        return { gravity: 0.38, damping: 0.965, stiffness: 14, color: '#854D0E', strokeWidth: 3.5 };
      case 'gold-chain':
        return { gravity: 0.55, damping: 0.985, stiffness: 18, color: '#EAB308', strokeWidth: 4 };
      case 'silver-chain':
        return { gravity: 0.52, damping: 0.985, stiffness: 18, color: '#E2E8F0', strokeWidth: 3.5 };
      case 'neon':
        return { gravity: 0.28, damping: 0.97, stiffness: 10, color: '#FF7817', strokeWidth: 3 };
      case 'spider-thread':
        return { gravity: 0.22, damping: 0.98, stiffness: 8, color: '#F8FAFC', strokeWidth: 1.2 };
      case 'cotton':
        return { gravity: 0.35, damping: 0.96, stiffness: 12, color: '#F5F5DC', strokeWidth: 3 };
      case 'crystal':
        return { gravity: 0.48, damping: 0.98, stiffness: 16, color: '#BAE6FD', strokeWidth: 3 };
      case 'custom':
        return { gravity: 0.4, damping: 0.975, stiffness: 12, color: '#FF9B3D', strokeWidth: 3 };
      case 'thread':
      default:
        return { gravity: 0.42, damping: 0.978, stiffness: 12, color: '#FFB300', strokeWidth: 2.5 };
    }
  };

  const initPoints = useCallback(() => {
    const pts: Point[] = [];
    const segLen = ropeLength / segments;
    const startX = (containerRef.current?.clientWidth || 300) / 2 + anchorXOffset;
    const startY = 0;

    for (let i = 0; i <= segments; i++) {
      // Add slight initial arc swing
      const arcProgress = i / segments;
      const initialOffsetX = Math.sin(arcProgress * Math.PI) * initialSwing;
      const x = startX + initialOffsetX;
      const y = startY + i * segLen;

      pts.push({
        x,
        y,
        oldX: x - initialOffsetX * 0.1, // initial velocity
        oldY: y,
        pinned: i === 0,
      });
    }
    pointsRef.current = pts;
  }, [ropeLength, segments, anchorXOffset, initialSwing]);

  useEffect(() => {
    initPoints();
  }, [initPoints]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;

    const renderLoop = () => {
      time += 0.02;
      const container = containerRef.current;
      if (!container) return;

      const width = container.clientWidth;
      const height = container.clientHeight;

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      ctx.clearRect(0, 0, width, height);

      const pts = pointsRef.current;
      if (pts.length === 0) return;

      const params = getPhysicsParams(ropeType);
      const segLen = ropeLength / segments;

      // Keep anchor pinned at top center
      pts[0].x = width / 2 + anchorXOffset;
      pts[0].y = 0;

      // Update positions with Verlet integration
      const wind = Math.sin(time * 1.5) * 0.08;

      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        if (p.pinned) continue;

        // If user is dragging the charm (last point)
        if (isDraggingRef.current && i === pts.length - 1 && dragPointRef.current) {
          p.x = dragPointRef.current.x;
          p.y = dragPointRef.current.y;
          p.oldX = p.x;
          p.oldY = p.y;
          continue;
        }

        const vx = (p.x - p.oldX) * params.damping;
        const vy = (p.y - p.oldY) * params.damping;

        p.oldX = p.x;
        p.oldY = p.y;

        p.x += vx + wind;
        p.y += vy + params.gravity;
      }

      // Relaxation constraints
      for (let iter = 0; iter < params.stiffness; iter++) {
        for (let i = 0; i < pts.length - 1; i++) {
          const p1 = pts[i];
          const p2 = pts[i + 1];

          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          const diff = (dist - segLen) / dist;

          if (!p1.pinned) {
            p1.x += dx * 0.5 * diff;
            p1.y += dy * 0.5 * diff;
          }
          if (!p2.pinned && !(isDraggingRef.current && i + 1 === pts.length - 1)) {
            p2.x -= dx * 0.5 * diff;
            p2.y -= dy * 0.5 * diff;
          }
        }
      }

      // Draw Rope on Canvas
      ctx.save();

      if (ropeType === 'neon') {
        // Neon glow
        ctx.shadowColor = '#FF7817';
        ctx.shadowBlur = 12;
        ctx.strokeStyle = '#FF7817';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();

        ctx.shadowBlur = 4;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (ropeType === 'gold-chain' || ropeType === 'silver-chain') {
        // Chain links
        const isGold = ropeType === 'gold-chain';
        for (let i = 0; i < pts.length - 1; i++) {
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const midX = (p1.x + p2.x) / 2;
          const midY = (p1.y + p2.y) / 2;
          const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

          ctx.save();
          ctx.translate(midX, midY);
          ctx.rotate(angle);

          // Oval ring
          ctx.strokeStyle = isGold ? '#FFB300' : '#E2E8F0';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(0, 0, segLen * 0.55, 3.2, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Highlight
          ctx.strokeStyle = isGold ? '#FFF9C4' : '#FFFFFF';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(-1, -1, segLen * 0.45, 1.8, 0, 0, Math.PI);
          ctx.stroke();

          ctx.restore();
        }
      } else if (ropeType === 'crystal') {
        // Faceted crystal beads
        for (let i = 0; i < pts.length - 1; i++) {
          const p = pts[i];
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
          ctx.shadowColor = '#38BDF8';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-1, -1, 1.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        // Twisted thread or leather cord
        ctx.strokeStyle = params.color;
        ctx.lineWidth = params.strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Outer soft glow
        if (ropeType === 'thread' || ropeType === 'custom') {
          ctx.shadowColor = 'rgba(255, 179, 0, 0.4)';
          ctx.shadowBlur = 6;
        }

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);

        // Smooth curve through points
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) / 2;
          const yc = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.stroke();

        // Metallic thread highlight dash
        if (ropeType === 'thread') {
          ctx.strokeStyle = '#FFF9C4';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 6]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      ctx.restore();

      // Update charm attachment position and angle
      const lastPt = pts[pts.length - 1];
      const prevPt = pts[pts.length - 2];
      const angle = Math.atan2(lastPt.x - prevPt.x, lastPt.y - prevPt.y);

      setCharmTransform({
        x: lastPt.x,
        y: lastPt.y,
        angle: -angle * (180 / Math.PI),
      });

      animationFrameRef.current = requestAnimationFrame(renderLoop);
    };

    animationFrameRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [ropeLength, segments, ropeType, anchorXOffset]);

  // Pointer event handlers for drag and nudge interactions
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const pts = pointsRef.current;
    if (pts.length === 0) return;

    const lastPt = pts[pts.length - 1];
    const dist = Math.hypot(mouseX - lastPt.x, mouseY - lastPt.y);

    // If clicked near the bottom charm or rope
    if (dist < 100) {
      isDraggingRef.current = true;
      setIsDragging(true);
      dragPointRef.current = { x: mouseX, y: mouseY };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      sound.playClick();
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const now = performance.now();

    // Track mouse velocity for nudge
    if (lastMousePosRef.current) {
      const dt = now - lastMousePosRef.current.time;
      if (dt > 10 && dt < 100) {
        const vx = ((mouseX - lastMousePosRef.current.x) / dt) * 5;
        // If not dragging, apply impulse if cursor sweeps across rope
        if (!isDraggingRef.current && interactive) {
          const pts = pointsRef.current;
          for (let i = 1; i < pts.length; i++) {
            const d = Math.hypot(mouseX - pts[i].x, mouseY - pts[i].y);
            if (d < 35) {
              pts[i].x += vx * 1.5;
              sound.playNudge();
              break;
            }
          }
        }
      }
    }
    lastMousePosRef.current = { x: mouseX, y: mouseY, time: now };

    if (isDraggingRef.current) {
      dragPointRef.current = { x: mouseX, y: mouseY };
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      setIsDragging(false);
      dragPointRef.current = null;
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      sound.playSwoosh();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative select-none overflow-visible touch-none cursor-grab active:cursor-grabbing ${className}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-10"
      />

      {/* Render the attached charm at the end of the rope */}
      {renderCharm && (
        <div
          className="absolute z-20 pointer-events-auto transition-transform duration-75"
          style={{
            left: `${charmTransform.x}px`,
            top: `${charmTransform.y}px`,
            transform: `translate(-50%, 0) rotate(${charmTransform.angle}deg)`,
            transformOrigin: 'top center',
          }}
        >
          {renderCharm(charmTransform.angle, isDragging)}
        </div>
      )}

      {/* Subtle indicator hint on first hover */}
      {interactive && isHovered && !isDragging && (
        <div className="absolute top-8 right-4 text-[10px] tracking-wider uppercase bg-black/60 border border-orange-500/30 text-orange-400 px-2 py-0.5 rounded-full pointer-events-none animate-pulse">
          Drag or nudge to swing
        </div>
      )}
    </div>
  );
};
