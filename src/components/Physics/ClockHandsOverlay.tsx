/**
 * Live hands for the clock charms.
 *
 * The charm's own artwork is a DOM element that the physics loop re-transforms every frame, so
 * anything drawn inside it swings with the pendant for free: the hands only have to follow the wall
 * clock. They are drawn in the artwork's own coordinate box, which is how the dial centre and the
 * hand lengths were measured, so they stay on the dial at any charm size.
 *
 * The second hand steps once a second and the minute hand once a minute, the way a quartz dial
 * moves. Painted straight onto the nodes rather than through React state, so ticking costs no
 * re-render, and the time is re-read from the system each tick - which also covers a laptop waking
 * from sleep with a corrected clock.
 */
import { useEffect, useRef } from 'react';
import type { ClockFace } from '../../data/clockCharms';

type Hand = 'hour' | 'minute' | 'second';

export default function ClockHandsOverlay({ face }: { face: ClockFace }) {
  const refs = {
    hour: useRef<SVGGElement>(null),
    minute: useRef<SVGGElement>(null),
    second: useRef<SVGGElement>(null),
  };

  useEffect(() => {
    const spin = (hand: Hand, degrees: number) => {
      refs[hand].current?.setAttribute(
        'transform',
        `rotate(${degrees.toFixed(2)} ${face.cx.toFixed(2)} ${face.cy.toFixed(2)})`,
      );
    };
    const paint = () => {
      const now = new Date();
      const seconds = now.getSeconds();
      const minutes = now.getMinutes() + seconds / 60;
      const hours = (now.getHours() % 12) + minutes / 60;
      spin('hour', hours * 30);
      spin('minute', minutes * 6);
      spin('second', seconds * 6);
    };
    paint();
    // A quarter-second poll keeps the step within a blink of the true second without a frame loop.
    const timer = window.setInterval(paint, 250);
    return () => window.clearInterval(timer);
  }, [face]);

  const blade = (hand: Hand) => {
    const h = face[hand];
    if (!h) return null;
    return (
      <g ref={refs[hand]}>
        <line
          x1={face.cx}
          y1={face.cy + h.tail * face.r}
          x2={face.cx}
          y2={face.cy - h.len * face.r}
          stroke={h.color}
          strokeWidth={h.width * face.r}
          strokeLinecap="round"
        />
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${face.vbWidth} ${face.vbHeight}`}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 15 }}
      aria-hidden="true"
      focusable="false"
    >
      {blade('hour')}
      {blade('minute')}
      {blade('second')}
      <circle cx={face.cx} cy={face.cy} r={face.hub.r * face.r} fill={face.hub.color} />
    </svg>
  );
}
