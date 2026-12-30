"use client";

import { useEffect, useRef } from "react";
import { withBasePath } from "@/lib/base-path";

const TAU = Math.PI * 2;
/** The nearest turn that faces the visitor. */
const facing = (turn: number) => Math.round(turn / TAU) * TAU;

/**
 * Noor's chair. It comes in as a chair, turns to face you as the letter ن, and
 * the lamp above it comes on as the letter's dot. Then it turns with a finger,
 * a mouse or the arrow keys. Nothing is drawn while it stands still.
 */
export function NoonChair() {
  const box = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLCanvasElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stage = box.current!;
    const canvas = picture.current!;
    const range = input.current!;
    if (typeof IntersectionObserver === "undefined") return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const events = new AbortController();
    const { signal } = events;

    let scene: ReturnType<typeof import("./noon-scene").noonScene> | undefined;
    let turn = still ? 0 : -TAU + 0.85;
    let speed = 0;
    let rock = 0;
    let rockSpeed = 0;
    let light = still ? 1 : 0;
    let on = still;
    /** Where the chair is heading. Without one it coasts to a stop. */
    let goal: number | undefined;
    let held = false;
    let frame = 0;
    let last = 0;

    const draw = () => scene?.draw(turn, rock, light);
    const say = (angle = turn) => {
      const degrees = Math.round(((angle - facing(angle)) / TAU) * 360);
      range.value = String(degrees);
      range.setAttribute(
        "aria-valuetext",
        Math.abs(degrees) < 15 ? "From the front: the letter noon" : `Turned ${Math.abs(degrees)} degrees: a chair`,
      );
    };
    const step = (time: number) => {
      const dt = Math.min(0.032, (time - last) / 1000 || 0.016);
      last = time;
      const before = speed;
      if (!held) {
        if (goal !== undefined) speed += ((goal - turn) * 16 - speed * 6.2) * dt;
        else {
          speed *= Math.exp(-3.2 * dt);
          // Close to the front, the letter pulls the chair in.
          if (Math.abs(speed) < 1.2 && Math.abs(turn - facing(turn)) < 0.4) goal = facing(turn);
        }
        turn += speed * dt;
      }
      // Its bottom is round, so starting and stopping rocks it.
      rockSpeed += ((held ? 0 : (before - speed) * 0.35) / Math.max(dt, 0.008)) * dt;
      rockSpeed += (-rock * 46 - rockSpeed * 4.4) * dt;
      rock = Math.max(-0.16, Math.min(0.16, rock + rockSpeed * dt));
      if (on) light = Math.min(1, light + dt * 2.2);
      draw();
      const resting =
        !held &&
        Math.abs(speed) < 0.02 &&
        (goal === undefined || Math.abs(goal - turn) < 0.003) &&
        Math.abs(rock) < 0.001 &&
        Math.abs(rockSpeed) < 0.008 &&
        (light === 1 || !on);
      if (resting) {
        frame = 0;
        say();
      } else frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (frame || !scene) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const lampOn = () => {
      on = true;
      stage.setAttribute("data-on", "");
    };
    const turnTo = (to: number) => {
      goal = to;
      say(to);
      if (still) {
        turn = to;
        draw();
      } else wake();
    };

    // Dragging moves the chair with the hand, from wherever it is.
    let from = 0;
    let moved = 0;
    range.addEventListener(
      "pointerdown",
      (event) => {
        if (!scene || event.button !== 0) return;
        range.setPointerCapture(event.pointerId);
        lampOn();
        held = true;
        goal = undefined;
        speed = 0;
        from = event.clientX;
        moved = event.timeStamp;
        wake();
      },
      { signal },
    );
    range.addEventListener(
      "pointermove",
      (event) => {
        if (!held) return;
        const by = ((event.clientX - from) / stage.clientWidth) * 4.2;
        const time = Math.max(8, event.timeStamp - moved) / 1000;
        turn += by;
        speed = Math.max(-9, Math.min(9, speed * 0.6 + (by / time) * 0.4));
        from = event.clientX;
        moved = event.timeStamp;
      },
      { signal },
    );
    const letGo = (event: PointerEvent) => {
      if (!held) return;
      held = false;
      if (still || event.timeStamp - moved > 90) speed = 0;
      wake();
    };
    range.addEventListener("pointerup", letGo, { signal });
    range.addEventListener("pointercancel", letGo, { signal });
    range.addEventListener(
      "keydown",
      (event) => {
        const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
        if (!by && event.key !== "Home") return;
        event.preventDefault();
        lampOn();
        turnTo(by ? (goal ?? turn) + (by * TAU) / 12 : facing(turn));
      },
      { signal },
    );
    // Screen readers can set the slider directly.
    range.addEventListener(
      "input",
      () => {
        if (!held) turnTo(facing(turn) + (Number(range.value) / 360) * TAU);
      },
      { signal },
    );

    const size = new ResizeObserver(() => {
      if (!scene) return;
      scene.resize(canvas.clientWidth, canvas.clientHeight, Math.min(2, window.devicePixelRatio));
      draw();
    });
    // The 3D code is fetched a screen before it is needed. Until then, and
    // whenever 3D is not available, the picture of the chair stands in.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        import("./noon-scene")
          .then(({ noonScene }) => {
            if (signal.aborted) return;
            scene = noonScene(canvas);
            size.observe(canvas);
            stage.setAttribute("data-ready", "");
            if (still) lampOn();
            else seen.observe(stage);
          })
          .catch(lampOn);
      },
      { rootMargin: "900px 0px" },
    );
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (!on) {
          turnTo(0);
          lamp = setTimeout(lampOn, 850);
        }
      },
      { threshold: 0.55 },
    );
    let lamp: ReturnType<typeof setTimeout> | undefined;
    canvas.addEventListener("webglcontextlost", () => stage.removeAttribute("data-ready"), { signal });
    say(0);
    near.observe(stage);

    return () => {
      events.abort();
      clearTimeout(lamp);
      cancelAnimationFrame(frame);
      near.disconnect();
      seen.disconnect();
      size.disconnect();
      scene?.dispose();
      stage.removeAttribute("data-ready");
      stage.removeAttribute("data-on");
    };
  }, []);

  return (
    <div ref={box} className="making-noon">
      <div className="making-noon-beam" />
      <img
        src={withBasePath("/assets/making/noon-chair.webp")}
        alt="An armchair in the shape of the Arabic letter noon: a yellow bowl with a round lamp above it"
        width={1200}
        height={1200}
        loading="lazy"
        decoding="async"
      />
      <canvas ref={picture} aria-hidden="true" />
      <span className="making-noon-lamp" />
      <input ref={input} type="range" min={-180} max={180} step={1} defaultValue={0} aria-label="Turn the chair" />
    </div>
  );
}
