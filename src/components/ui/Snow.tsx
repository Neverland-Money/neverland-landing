'use client';

import { useEffect, useRef } from 'react';

import { useReducedMotion } from '@/components/hooks/useReducedMotion';
import {
  addHeap,
  addSnow,
  brushSnow,
  createSnowPile,
  depthAt,
  fillSnow,
  type SnowPile,
  settleSnow,
  surfaceAt,
  toPile,
} from '@/lib/snowPile';
import { useWinter } from '@/lib/winter';

/** Snow gathers on every element with this attribute, and falls off without it. */
const LEDGE = '[data-snow-ledge]';
/** An element that tilts marks both ends of its top edge with this one. */
const CORNER = '[data-snow-corner]';
/** Pressing one of these shakes off the snow on it, but not on a card around it. */
const BUTTON = 'a, button';

const REACH = 15; // Half the width that the pointer brushes clean
const GRAVITY = 1400;
const MIN_BALL = 4;
/** Reached only where heaps add to the snow of a wide card */
const MAX_BALL = 48;
const MAX_POWDER = 600;
/** A clump falls off for every so many pixels that tilting moves a corner */
const SHAKE = 0.7;
const FADE = 0.8; // Seconds, as long as a card takes to fade in
/** A ball falls once the pointer has rested this long, in milliseconds */
const REST = 300;
/** Milliseconds between two drawings of piles that only grow, flake by flake */
const GROWTH = 200;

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
  /** Where on the page and how it was last drawn */
  drawn: number[];
  radius: number;
  /** Fixed on the screen, in front of the page and the piles on it */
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
  /** Drawn over the screen, not on the page, like the ledge it came from */
  inFront: boolean;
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
const ballArea = (radius: number) => Math.PI * radius * radius;
const ballRadius = (area: number) =>
  Math.min(MAX_BALL, Math.sqrt(area / Math.PI) * 0.9);

/**
 * Runs the snow. What falls or lies on fixed elements is drawn on `canvas`,
 * which covers the screen. Snow that lies on the page is drawn on `ground`,
 * which scrolls with it: browsers scroll before scripts run, so on a fixed
 * canvas the piles would trail behind their cards.
 *
 * `stop` clears it at once, and `end` first lets all of it fall off.
 */
function letItSnow(canvas: HTMLCanvasElement, ground: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  const groundContext = ground.getContext('2d');
  if (!context || !groundContext) return;

  let width = 0;
  let height = 0;
  /** How far the ground reaches past the screen, so a fast scroll stays on it */
  let margin = 0;
  let groundOffset = 0; // From the top of the page
  let groundDrawn = 0; // When, or 0 to draw it in the next frame
  let flakes: Flake[] = [];
  let powder: Powder[] = [];
  let balls: Ball[] = [];
  let roll: Roll | null = null;
  let ledges: Ledge[] = [];
  /** How visible the flakes are: 1, but for a moment at the start and the end */
  let presence = 0;
  let isEnding = false;
  let pointer: { x: number; y: number; time: number } | null = null;
  const known = new WeakMap<Element, Ledge>();

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const isSameWidth = width === innerWidth;
    width = innerWidth;
    height = innerHeight;
    margin = Math.round(height / 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    ground.width = canvas.width;
    ground.height = Math.round((height + margin * 2) * ratio);
    ground.style.height = `${height + margin * 2}px`;
    groundContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    groundDrawn = 0;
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
        // Unlike the box on screen, these stay the same when a button grows
        const { offsetWidth, offsetHeight } = element;
        if (offsetWidth < 20) return [];
        let ledge = known.get(element);
        if (!ledge || ledge.pile.width !== offsetWidth) {
          const radius = Math.min(
            Number.parseFloat(getComputedStyle(element).borderTopLeftRadius) ||
              0,
            offsetHeight / 2,
            offsetWidth / 2,
          );
          ledge = {
            element,
            pile: createSnowPile(offsetWidth, radius),
            rect,
            corners: [...element.querySelectorAll(CORNER)],
            slope: 0,
            shaken: 0,
            opacity: 0,
            drawn: [],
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
    rect.bottom > -margin &&
    rect.top < height + margin &&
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

  const puff = (
    x: number,
    y: number,
    count: number,
    inFront: boolean,
    push = 0,
  ) => {
    if (y < 0 || y > height) return; // Out of sight
    for (let i = 0; i < count && powder.length < MAX_POWDER; i++) {
      powder.push({
        x: x + between(-6, 6),
        y: y + between(-5, 3),
        vx: push * between(0.1, 0.5) + between(-50, 50),
        vy: between(-130, -10),
        r: between(0.6, 2.1),
        life: between(0.5, 1.1),
        inFront,
      });
    }
  };

  const drop = () => {
    if (!roll) return;
    if (roll.r < MIN_BALL) puff(roll.x, roll.y, 5, roll.from.inFront, roll.vx);
    else balls.push({ ...roll, vx: roll.vx * 0.5, vy: -70 });
    roll = null;
  };

  /** Lets one clump slide off, toward the side that dips. */
  const shed = (ledge: Ledge, along = Math.random() * ledge.rect.width) => {
    const x = ledge.rect.left + along;
    const y = surfaceOn(ledge, along);
    const area = brushSnow(
      ledge.pile,
      onPile(ledge, along),
      onPile(ledge, between(8, 18)),
    );
    if (area < 4 || y > height) return; // Too little, or below the screen
    const vx = ledge.slope * 1500 + between(-25, 25);
    puff(x, y, 2, ledge.inFront, vx);
    if (area < 30) return;
    const r = ballRadius(area) * between(0.5, 0.8);
    balls.push({ x, y, vx, vy: between(-40, 20), r, turn: x, from: ledge });
  };

  /** Lets all of its snow fall off at once. */
  const shakeOff = (ledge: Ledge) => {
    if (roll?.from === ledge) drop();
    if (!ledge.element.isConnected || !isShown(ledge)) return;
    for (let along = 8; along < ledge.rect.width; along += 14) {
      puff(ledge.rect.left + along, surfaceOn(ledge, along), 3, ledge.inFront);
      shed(ledge, along);
    }
    fillSnow(ledge.pile, 0); // The clumps leave a little between them
  };

  const burst = (ball: Ball) =>
    puff(ball.x, ball.y, Math.round(ball.r * 1.8), ball.from.inFront);

  /** Brushes one point of the pointer's path; true when it touched snow. */
  const brush = (x: number, y: number, dx: number, dy: number, vx: number) => {
    for (const ledge of ledges) {
      const { rect } = ledge;
      const along = x - rect.left;
      if (along < -REACH || along > rect.width + REACH || !isShown(ledge)) {
        continue;
      }
      const above = y - surfaceOn(ledge, along);
      // Down to the edge under a heap, or a little below it
      const depth = depthAt(ledge.pile, onPile(ledge, along));
      if (above < -REACH || above > Math.max(22, depth)) continue;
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
        puff(x, y, Math.min(4, Math.ceil(area / 25)), ledge.inFront, vx);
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
      // A big ball reaches further ahead than the pointer
      roll.area += brushSnow(
        ledge.pile,
        onPile(ledge, under),
        onPile(ledge, roll.r),
      );
      roll.r = ballRadius(roll.area);
      roll.y = surfaceOn(ledge, under) - roll.r * 0.8;
      if (area > 12 && Math.random() < 0.3) puff(x, y, 1, ledge.inFront, vx);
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
    if (event.button === 0) press(event.target);
  };

  const press = (target: EventTarget | null) => {
    if (!(target instanceof Element)) return;
    const button = target.closest(BUTTON);
    for (const ledge of ledges) {
      if (button?.contains(ledge.element)) shakeOff(ledge);
    }
  };

  /** Only for the keyboard: a pointer has shaken the snow off on its way down. */
  const onClick = ({ target, detail }: MouseEvent) => {
    if (detail === 0) press(target);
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
      grain.y += grain.vy * seconds - (grain.inFront ? 0 : scrolled);
      grain.life -= seconds;
    }
    powder = powder.filter(({ life }) => life > 0);

    if (roll && now - roll.movedAt > REST) drop();
    if (roll && !roll.from.inFront) roll.y -= scrolled;
    balls = balls.filter((ball) => {
      ball.vy += GRAVITY * seconds;
      const fall = ball.vy * seconds;
      ball.x += ball.vx * seconds;
      ball.y += fall - (ball.from.inFront ? 0 : scrolled);
      ball.turn += (ball.vx / ball.r) * seconds;
      const ledge = fall > 0 && land(ball.x, ball.y + ball.r, fall, ball.from);
      if (ledge) {
        addHeap(
          ledge.pile,
          onPile(ledge, ball.x - ledge.rect.left),
          ballArea(ball.r),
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

  const drawPile = (
    context: CanvasRenderingContext2D,
    { element, pile, rect, slope, opacity }: Ledge,
  ) => {
    const { depth, edge } = pile;
    const step = rect.width / (depth.length - 1);
    const at = (i: number) => rect.left + i * step;
    // What is fixed on the screen comes and goes, and its snow fades along
    const fixed = element.closest('.fixed');
    const shown = fixed ? Number(getComputedStyle(fixed).opacity) : 1;
    context.save();
    context.globalAlpha = opacity * shown;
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

  const drawBall = (
    context: CanvasRenderingContext2D,
    { x, y, r, turn }: Ball,
  ) => {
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

  const drawSnow = (context: CanvasRenderingContext2D, inFront: boolean) => {
    for (const ledge of ledges) {
      if (ledge.inFront === inFront && isShown(ledge)) drawPile(context, ledge);
    }

    context.fillStyle = '#ffffff';
    for (const grain of powder) {
      if (grain.inFront !== inFront) continue;
      context.globalAlpha = Math.min(1, grain.life * 2);
      context.beginPath();
      context.arc(grain.x, grain.y, grain.r, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;

    for (const ball of balls) {
      if (ball.from.inFront === inFront) drawBall(context, ball);
    }
    if (roll && roll.r >= MIN_BALL && roll.from.inFront === inFront) {
      drawBall(context, roll);
    }
  };

  /** Keeps the screen well inside the ground; returns its top on the screen. */
  const moveGround = () => {
    const { top, bottom } = ground.getBoundingClientRect();
    if (top <= -margin / 2 && bottom >= height + margin / 2) return top;
    groundOffset -= top + margin;
    ground.style.translate = `0 ${groundOffset}px`;
    groundDrawn = 0;
    return -margin;
  };

  /** Whether a pile on the page moved, tilted or faded since it was drawn. */
  const hasChanged = (ledge: Ledge) => {
    const { rect, slope, drawn } = ledge;
    const opacity = isShown(ledge) ? ledge.opacity : 0;
    const now = [rect.left, rect.top + scroll, rect.width];
    const isSame =
      drawn[3] === slope &&
      drawn[4] === opacity &&
      now.every((value, i) => Math.abs(value - drawn[i]) < 0.5);
    if (!isSame) ledge.drawn = [...now, slope, opacity];
    return !isSame;
  };

  /**
   * Draws the ground only when its snow changes. Scrolling moves it along with
   * the page, and a canvas this large is slow to hand to the screen.
   */
  const drawGround = (now: number) => {
    const top = moveGround();
    const isFalling =
      powder.some(({ inFront }) => !inFront) ||
      [...balls, ...(roll ? [roll] : [])].some(({ from }) => !from.inFront);
    // All of them, since each remembers how it is drawn now
    const changed = ledges.filter(
      (ledge) => !ledge.inFront && hasChanged(ledge),
    );
    const isDue = now - groundDrawn > GROWTH;
    if (!isFalling && changed.length === 0 && !isDue) return;
    // What fell is gone from the next frame on, and has to be wiped off
    groundDrawn = isFalling ? 0 : now;
    groundContext.clearRect(0, 0, width, height + margin * 2);
    groundContext.save();
    groundContext.translate(0, -top); // From the screen to the ground
    drawSnow(groundContext, false);
    groundContext.restore();
  };

  const draw = (now: number) => {
    drawGround(now);

    context.clearRect(0, 0, width, height);
    drawSnow(context, true);
    context.fillStyle = `rgba(255, 255, 255, ${presence / 2})`;
    context.beginPath();
    for (const { x, y, r } of flakes) {
      context.moveTo(x + r, y);
      context.arc(x, y, r, 0, Math.PI * 2);
    }
    context.fill();
  };

  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('click', onClick, { capture: true });
    window.removeEventListener('pointermove', onPointerMove);
    delete canvas.dataset.snowing;
    ground.style.translate = '';
    // Clears them too, and frees the memory of all those pixels
    canvas.width = 0;
    ground.width = 0;
  };

  const end = () => {
    if (!canvas.isConnected) stop(); // Nobody would see it fall
    isEnding = true;
    delete canvas.dataset.snowing;
  };

  let before = performance.now();
  let searched = 0;
  let scroll = window.scrollY;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const seconds = Math.min(0.05, Math.max(0, now - before) / 1000);
    before = now;
    // Before the search, which would forget these without shaking them off
    ledges = ledges.filter((ledge) => {
      if (!isEnding && ledge.element.matches(LEDGE)) return true;
      known.delete(ledge.element);
      shakeOff(ledge);
      return false;
    });
    // Elements come and go rarely, but they move on every scrolled frame
    if (!isEnding && now - searched > 400) {
      searched = now;
      findLedges();
    }
    for (const ledge of ledges) {
      measure(ledge);
    }
    ledges = ledges.filter(({ element }) => element.isConnected);
    const scrolled = window.scrollY - scroll;
    scroll = window.scrollY;
    const change = seconds / FADE;
    presence = isEnding
      ? Math.max(0, presence - change)
      : Math.min(1, presence + change);
    move(seconds, scrolled, now);
    draw(now);
    const isOver = presence === 0 && powder.length + balls.length === 0;
    if (isEnding && isOver) stop();
  };

  canvas.dataset.snowing = '';
  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  // Before a click handler can take the button away
  window.addEventListener('click', onClick, { capture: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  frame = requestAnimationFrame(tick);
  return { stop, end };
}

/**
 * Snow over the page while the winter theme is on. It gathers on the buttons
 * and cards, where the pointer can brush it off or roll it into snowballs.
 * Visitors who ask for less motion get none.
 */
export function Snow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ground = useRef<HTMLCanvasElement>(null);
  const snow = useRef<ReturnType<typeof letItSnow>>(undefined);
  const { isSeason, isOn } = useWinter();
  const isStill = useReducedMotion();

  useEffect(() => {
    if (!isOn || isStill || !canvas.current || !ground.current) return;
    snow.current?.stop(); // It may still be ending
    snow.current = letItSnow(canvas.current, ground.current);
    return () => snow.current?.end();
  }, [isOn, isStill]);

  // Its last snow may still fall when less motion is asked for, or on leaving
  useEffect(() => {
    if (isStill) snow.current?.stop();
    return () => snow.current?.stop();
  }, [isStill]);

  if (!isSeason) return null;
  return (
    <>
      <canvas
        ref={canvas}
        aria-hidden='true'
        className='pointer-events-none fixed inset-0 z-45 size-full'
      />
      {/* As tall as the page, and under what is fixed over it */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-0 z-39 overflow-clip'
      >
        <canvas ref={ground} className='absolute inset-x-0 top-0 w-full' />
      </div>
    </>
  );
}
