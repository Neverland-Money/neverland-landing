'use client';

import { useEffect, useRef } from 'react';

import {
  addSnow,
  brushSnow,
  createSnowPile,
  fillSnow,
  type SnowPile,
  settleSnow,
  surfaceAt,
  toPile,
} from '@/lib/snowPile';
import { useWrappedPhase } from '@/lib/wrapped';

/** Snow gathers on every element with this attribute. */
const LEDGE = '[data-snow-ledge]';
/** An element that tilts marks both ends of its top edge with this one. */
const CORNER = '[data-snow-corner]';

const REACH = 15; // Half the width that the pointer brushes clean
const GRAVITY = 1400;
const MIN_BALL = 4;
const MAX_BALL = 17;
const MAX_POWDER = 260;
/** A clump falls off for every so many pixels that tilting moves a corner */
const SHAKE = 0.7;
const FADE = 0.8; // Seconds, as long as a card takes to fade in
/** A ball falls once the pointer has rested this long, in milliseconds */
const REST = 300;

type Ledge = {
  element: Element;
  pile: SnowPile;
  rect: DOMRect;
  corners: Element[];
  /** How far the top edge drops per pixel to the right while it tilts */
  slope: number;
  /** How far tilting has moved its corners since snow last fell off */
  shaken: number;
  /** Rises from 0 to 1 once the element shows, since cards fade in too */
  opacity: number;
  radius: number;
  /** Fixed on the screen, so it covers the piles on the page behind it */
  inFront: boolean;
};
type Flake = { x: number; y: number; r: number; sway: number };
type Powder = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
};
type Ball = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  turn: number;
  /** The ledge it was rolled on, which it falls past */
  from: Ledge;
};
type Roll = Ball & { area: number; direction: number; movedAt: number };

const between = (min: number, max: number) => min + Math.random() * (max - min);
const ballRadius = (area: number) =>
  Math.min(MAX_BALL, Math.sqrt(area / Math.PI) * 0.9);

/** Runs the snow on a canvas that covers the screen; returns the cleanup. */
function letItSnow(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;

  let width = 0;
  let height = 0;
  let flakes: Flake[] = [];
  let powder: Powder[] = [];
  let balls: Ball[] = [];
  let roll: Roll | null = null;
  let ledges: Ledge[] = [];
  let pointer: { x: number; y: number; time: number } | null = null;
  const known = new WeakMap<Element, Ledge>();

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const isSameWidth = width === innerWidth;
    width = innerWidth;
    height = innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    // A phone's address bar only changes the height, so the flakes stay put
    if (isSameWidth) return;
    const count = Math.round(Math.min(80, Math.max(28, width / 18)));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: between(0.8, 2.6),
      sway: Math.random() * 6,
    }));
  };

  const findLedges = () => {
    ledges = [...document.querySelectorAll<HTMLElement>(LEDGE)].flatMap(
      (element) => {
        const rect = element.getBoundingClientRect();
        // Unlike the box on screen, this stays the same when a button grows on hover
        const { offsetWidth } = element;
        if (offsetWidth < 20) return [];
        let ledge = known.get(element);
        if (!ledge || ledge.pile.width !== offsetWidth) {
          const radius = Math.min(
            Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) ||
              0,
            rect.height / 2,
            rect.width / 2,
          );
          ledge = {
            element,
            pile: createSnowPile(offsetWidth, radius),
            rect,
            corners: [...element.querySelectorAll(CORNER)],
            slope: 0,
            shaken: 0,
            opacity: 0,
            radius,
            inFront: element.closest('.fixed') !== null,
          };
          // It has been snowing for a while when the visitor arrives
          fillSnow(ledge.pile, 0.5);
          known.set(element, ledge);
        }
        return [ledge];
      },
    );
  };

  /** Follows the element, which moves with the page and may tilt. */
  const measure = (ledge: Ledge) => {
    const box = ledge.element.getBoundingClientRect();
    if (ledge.corners.length !== 2) {
      ledge.rect = box;
      return;
    }
    const [left, right] = ledge.corners
      .map((corner) => corner.getBoundingClientRect())
      .sort((a, b) => a.left - b.left);
    const across = right.left - left.left;
    if (across <= 0) return;
    const slope = (right.top - left.top) / across;
    // Only tilting changes these two, not scrolling or fading in
    ledge.shaken +=
      Math.abs(slope - ledge.slope) * across +
      Math.abs(across - ledge.rect.width);
    ledge.slope = slope;
    ledge.rect = new DOMRect(left.left, left.top, across, box.height);
  };

  const onPile = ({ pile, rect }: Ledge, pixels: number) =>
    toPile(pile, pixels, rect.width);

  /** Where the snow's surface is on the screen, along pixels from the left */
  const surfaceOn = (ledge: Ledge, along: number) =>
    ledge.rect.top +
    ledge.slope * along +
    surfaceAt(ledge.pile, onPile(ledge, along));

  const isShown = ({ element, rect }: Ledge) =>
    rect.bottom > 0 &&
    rect.top < height &&
    element.checkVisibility?.({ opacityProperty: true }) !== false;

  /** The outermost elements that hide what is behind them */
  const covers = () =>
    ledges.filter(
      (ledge) =>
        ledge.inFront &&
        isShown(ledge) &&
        !ledge.element.parentElement?.closest(LEDGE),
    );

  const isCovered = (x: number, y: number) =>
    covers().some(
      ({ rect }) =>
        x > rect.left && x < rect.right && y > rect.top && y < rect.bottom,
    );

  const puff = (x: number, y: number, count: number, push = 0) => {
    for (let i = 0; i < count && powder.length < MAX_POWDER; i++) {
      powder.push({
        x: x + between(-6, 6),
        y: y + between(-5, 3),
        vx: push * between(0.1, 0.5) + between(-50, 50),
        vy: between(-130, -10),
        r: between(0.6, 2.1),
        life: between(0.5, 1.1),
      });
    }
  };

  const drop = () => {
    if (!roll) return;
    if (roll.r < MIN_BALL) puff(roll.x, roll.y, 5, roll.vx);
    else balls.push({ ...roll, vx: roll.vx * 0.5, vy: -70 });
    roll = null;
  };

  /** Lets one clump slide off, toward the side that dips. */
  const shed = (ledge: Ledge) => {
    const along = Math.random() * ledge.rect.width;
    const x = ledge.rect.left + along;
    const y = surfaceOn(ledge, along);
    const area = brushSnow(
      ledge.pile,
      onPile(ledge, along),
      onPile(ledge, between(8, 18)),
    );
    if (area < 4) return;
    const vx = ledge.slope * 1500 + between(-25, 25);
    puff(x, y, 2, vx);
    if (area < 30) return;
    const r = ballRadius(area) * between(0.5, 0.8);
    balls.push({ x, y, vx, vy: between(-40, 20), r, turn: x, from: ledge });
  };

  const burst = (ball: Ball) => puff(ball.x, ball.y, Math.round(ball.r * 1.8));

  /** Brushes one point of the pointer's path; true when it touched snow. */
  const brush = (x: number, y: number, dx: number, dy: number, vx: number) => {
    for (const ledge of ledges) {
      const { rect } = ledge;
      const along = x - rect.left;
      if (along < -REACH || along > rect.width + REACH || !isShown(ledge)) {
        continue;
      }
      const above = y - surfaceOn(ledge, along);
      if (above < -REACH || above > 22) continue;
      if (!ledge.inFront && isCovered(x, y)) continue;

      const area = brushSnow(
        ledge.pile,
        onPile(ledge, along),
        onPile(ledge, REACH),
      );
      const isRolling = roll !== null && roll.from === ledge;
      if (area < 1 && !isRolling) continue;

      const direction = Math.sign(dx);
      if (Math.abs(dx) <= Math.abs(dy) || direction === 0) {
        puff(x, y, Math.min(4, Math.ceil(area / 25)), vx);
        return true;
      }
      if (roll && (!isRolling || roll.direction !== direction)) drop();
      roll ??= {
        x,
        y,
        vx,
        vy: 0,
        r: 0,
        turn: 0,
        area: 0,
        from: ledge,
        direction,
        movedAt: 0,
      };
      roll.area += area;
      roll.r = ballRadius(roll.area);
      roll.vx = vx;
      roll.turn += dx / Math.max(roll.r, MIN_BALL);
      roll.movedAt = performance.now();
      roll.x = x + direction * (roll.r + 3);
      const under = roll.x - rect.left;
      roll.y = surfaceOn(ledge, under) - roll.r * 0.8;
      if (area > 12 && Math.random() < 0.3) puff(x, y, 1, vx);
      if (under < 0 || under > rect.width) drop();
      return true;
    }
    return false;
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!event.isPrimary) return; // Only the first finger brushes
    const { clientX: x, clientY: y, timeStamp: time } = event;
    const last = pointer;
    pointer = { x, y, time };
    if (!last || time - last.time > 200) return;

    const dx = x - last.x;
    const dy = y - last.y;
    const seconds = Math.max(time - last.time, 8) / 1000;
    const vx = Math.max(-500, Math.min(500, dx / seconds));
    const steps = Math.min(60, Math.ceil(Math.hypot(dx, dy) / 6));
    let touched = steps === 0;
    for (let i = 1; i <= steps; i++) {
      const share = i / steps;
      touched = brush(last.x + dx * share, last.y + dy * share, dx, dy, vx);
    }
    if (!touched) drop();
  };

  /** A new touch starts its own stroke, wherever the last one ended. */
  const onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    pointer = null;
    drop();
  };

  /** The ledge that something falling lands on, if the visitor can see it */
  const land = (x: number, y: number, fall: number, from?: Ledge) =>
    ledges.find((ledge) => {
      const { rect } = ledge;
      if (ledge === from || x < rect.left || x > rect.right) return false;
      const surface = surfaceOn(ledge, x - rect.left);
      return (
        y >= surface &&
        y - fall <= surface + 2 &&
        isShown(ledge) &&
        (ledge.inFront || !isCovered(x, y))
      );
    });

  const move = (seconds: number, scrolled: number, now: number) => {
    for (const flake of flakes) {
      const fall = (22 + flake.r * 20) * seconds;
      flake.sway += seconds;
      flake.x += Math.sin(flake.sway) * flake.r * 6 * seconds;
      flake.y += fall - scrolled * flake.r * 0.2;
      const ledge = land(flake.x, flake.y, fall);
      if (ledge) {
        addSnow(
          ledge.pile,
          onPile(ledge, flake.x - ledge.rect.left),
          flake.r * 9,
        );
        flake.y = -5;
        flake.x = Math.random() * width;
      } else if (flake.y > height + 5 || flake.y < -30) {
        // Wrap around, so a long jump down the page leaves them spread out
        const span = height + 35;
        flake.y = ((((flake.y + 30) % span) + span) % span) - 30;
        flake.x = Math.random() * width;
      }
    }

    // Finer snow than the flakes shown, so a cleaned button fills up again
    for (const ledge of ledges) {
      const { pile, rect } = ledge;
      if (isShown(ledge)) {
        ledge.opacity = Math.min(1, ledge.opacity + seconds / FADE);
      } else if (rect.bottom > 0 && rect.top < height) {
        ledge.opacity = 0;
      }
      for (; ledge.shaken > SHAKE; ledge.shaken -= SHAKE) {
        if (isShown(ledge)) shed(ledge);
      }
      if (Math.random() < seconds * (pile.width / 20)) {
        addSnow(pile, Math.random() * pile.width, 7);
      }
      settleSnow(pile);
    }

    for (const grain of powder) {
      grain.vy += 420 * seconds;
      grain.vx *= 1 - 1.5 * seconds;
      grain.x += grain.vx * seconds;
      grain.y += grain.vy * seconds - scrolled;
      grain.life -= seconds;
    }
    powder = powder.filter(({ life }) => life > 0);

    if (roll && now - roll.movedAt > REST) drop();
    if (roll && !roll.from.inFront) roll.y -= scrolled;
    balls = balls.filter((ball) => {
      ball.vy += GRAVITY * seconds;
      const fall = ball.vy * seconds;
      ball.x += ball.vx * seconds;
      ball.y += fall - scrolled;
      ball.turn += (ball.vx / ball.r) * seconds;
      const ledge = fall > 0 && land(ball.x, ball.y + ball.r, fall, ball.from);
      if (ledge) {
        addSnow(
          ledge.pile,
          onPile(ledge, ball.x - ledge.rect.left),
          ball.r * ball.r,
        );
        burst(ball);
        return false;
      }
      if (ball.y + ball.r >= height) {
        ball.y = height - ball.r;
        burst(ball);
        return false;
      }
      return true;
    });
  };

  const drawPile = ({ pile, rect, slope, opacity }: Ledge) => {
    const { depth, edge } = pile;
    const step = rect.width / (depth.length - 1);
    const at = (i: number) => rect.left + i * step;
    context.save();
    context.globalAlpha = opacity;
    // Slant everything along the top edge, starting at its left end
    context.transform(1, slope, 0, 1, 0, -slope * rect.left);
    context.beginPath();
    context.moveTo(rect.left, rect.top + edge[0]);
    for (let i = 1; i < depth.length; i++) {
      const y = rect.top + edge[i - 1] - depth[i - 1];
      const next = rect.top + edge[i] - depth[i];
      context.quadraticCurveTo(
        at(i - 1),
        y,
        (at(i - 1) + at(i)) / 2,
        (y + next) / 2,
      );
    }
    // Back along the element, a little over its edge where snow lies
    for (let i = depth.length - 1; i >= 0; i--) {
      context.lineTo(at(i), rect.top + edge[i] + Math.min(2.5, depth[i] * 0.4));
    }
    context.closePath();
    const shade = context.createLinearGradient(0, rect.top - 10, 0, rect.top);
    shade.addColorStop(0, '#ffffff');
    shade.addColorStop(1, '#d3ccf5');
    context.fillStyle = shade;
    context.fill();
    context.restore();
  };

  const drawBall = ({ x, y, r, turn }: Ball) => {
    const shade = context.createRadialGradient(
      x - r * 0.35,
      y - r * 0.4,
      r * 0.1,
      x,
      y,
      r,
    );
    shade.addColorStop(0, '#ffffff');
    shade.addColorStop(0.6, '#ece8ff');
    shade.addColorStop(1, '#b3a8e3');
    context.fillStyle = shade;
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2);
    context.fill();
    // Dents that turn with it, so it looks rolled
    context.fillStyle = 'rgba(140, 124, 205, 0.4)';
    for (const [angle, reach] of [
      [0, 0.55],
      [2.2, 0.45],
      [4.1, 0.6],
    ]) {
      context.beginPath();
      context.arc(
        x + Math.cos(turn + angle) * r * reach,
        y + Math.sin(turn + angle) * r * reach,
        r * 0.14,
        0,
        Math.PI * 2,
      );
      context.fill();
    }
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    const shown = ledges.filter(isShown);

    context.save();
    context.beginPath();
    context.rect(0, 0, width, height);
    for (const { rect, radius } of covers()) {
      context.roundRect(rect.left, rect.top, rect.width, rect.height, radius);
    }
    context.clip('evenodd');
    for (const ledge of shown) if (!ledge.inFront) drawPile(ledge);
    context.restore();
    for (const ledge of shown) if (ledge.inFront) drawPile(ledge);

    context.fillStyle = 'rgba(255, 255, 255, 0.5)';
    context.beginPath();
    for (const { x, y, r } of flakes) {
      context.moveTo(x + r, y);
      context.arc(x, y, r, 0, Math.PI * 2);
    }
    context.fill();

    context.fillStyle = '#ffffff';
    for (const { x, y, r, life } of powder) {
      context.globalAlpha = Math.min(1, life * 2);
      context.beginPath();
      context.arc(x, y, r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;

    for (const ball of balls) drawBall(ball);
    if (roll && roll.r >= MIN_BALL) drawBall(roll);
  };

  let frame = 0;
  let before = performance.now();
  let searched = 0;
  let scroll = window.scrollY;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const seconds = Math.min(0.05, Math.max(0, now - before) / 1000);
    before = now;
    // Elements come and go rarely, but they move on every scrolled frame
    if (now - searched > 400) {
      searched = now;
      findLedges();
    }
    for (const ledge of ledges) {
      measure(ledge);
    }
    ledges = ledges.filter(({ element }) => element.isConnected);
    const scrolled = window.scrollY - scroll;
    scroll = window.scrollY;
    move(seconds, scrolled, now);
    draw();
  };

  canvas.dataset.snowing = '';
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  frame = requestAnimationFrame(tick);
  return () => {
    delete canvas.dataset.snowing;
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    context.clearRect(0, 0, width, height);
  };
}

/**
 * Snow over the page for as long as Wrapped runs. It gathers on the buttons
 * and cards, where the pointer can brush it off or roll it into snowballs. Visitors who
 * ask for less motion get none.
 */
export function Snow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const isSeason = useWrappedPhase() !== 'off';

  useEffect(() => {
    if (!isSeason) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop: (() => void) | undefined;
    const update = () => {
      stop?.();
      stop =
        calm.matches || !canvas.current ? undefined : letItSnow(canvas.current);
    };
    update();
    calm.addEventListener('change', update);
    return () => {
      calm.removeEventListener('change', update);
      stop?.();
    };
  }, [isSeason]);

  if (!isSeason) return null;
  return (
    <canvas
      ref={canvas}
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 z-45 size-full'
    />
  );
}
