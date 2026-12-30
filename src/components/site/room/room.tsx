"use client";

import { useEffect, useRef } from "react";
import { withBasePath } from "@/lib/base-path";
import type { Room as RoomName } from "./layouts";
import type { RoomScene } from "./scene";

const ASK = "room:ask";

const FILM = "room:film";

/** Turn the lights down further while her film plays. */
export function hushRoom(on: boolean) {
  document.dispatchEvent(new CustomEvent<boolean>(FILM, { detail: on }));
}

/** Set out the chairs for what the visitor picked. */
export function askRoom(room: RoomName) {
  document.dispatchEvent(new CustomEvent<RoomName>(ASK, { detail: room }));
}

/**
 * One fixed room behind the page, seen through every section marked
 * `data-act`. Without WebGL the page still works: her photo stands in.
 */
export function Room() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ground = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Skip downloading and initializing Three.js when reduced motion is requested;
    // her static armchair photo already stands in as the room fallback.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.setAttribute("data-flat", "");
      return () => {
        document.documentElement.removeAttribute("data-flat");
      };
    }

    let scene: RoomScene | undefined;
    let gone = false;
    let idleId: number | undefined;
    let timerId: number | undefined;
    let pendingAsk: RoomName | undefined;
    let pendingFilm: boolean | undefined;

    const onAsk = (event: Event) => {
      const next = (event as CustomEvent<RoomName>).detail;
      if (scene) scene.ask(next);
      else pendingAsk = next;
    };
    const onFilm = (event: Event) => {
      const next = (event as CustomEvent<boolean>).detail;
      if (scene) scene.hush(next);
      else pendingFilm = next;
    };
    document.addEventListener(ASK, onAsk);
    document.addEventListener(FILM, onFilm);

    const loadScene = () => {
      import("./scene")
        .then(({ createRoom }) => {
          if (gone || !canvas.current || !ground.current) return;
          scene = createRoom({
            canvas: canvas.current,
            ground: ground.current,
            acts: [...document.querySelectorAll<HTMLElement>("[data-act]")],
            photo: withBasePath("/assets/yasmin/armchair.webp"),
            logo: withBasePath("/assets/hirefound-signature.svg"),
            still: false,
            onShow: (on) => ground.current?.toggleAttribute("data-ready", on),
          });
          if (pendingAsk !== undefined) scene.ask(pendingAsk);
          if (pendingFilm !== undefined) scene.hush(pendingFilm);
        })
        .catch(() => {
          // No WebGL: her photo stays, and each section paints its own ground.
          document.documentElement.setAttribute("data-flat", "");
        });
    };

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(loadScene, { timeout: 250 });
    } else {
      timerId = window.setTimeout(loadScene, 50);
    }

    return () => {
      gone = true;
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
      document.documentElement.removeAttribute("data-flat");
      document.removeEventListener(ASK, onAsk);
      document.removeEventListener(FILM, onFilm);
      scene?.dispose();
    };
  }, []);

  return (
    <div ref={ground} className="room" aria-hidden="true">
      <img
        src={withBasePath("/assets/yasmin/armchair.webp")}
        alt=""
        width={1500}
        height={1377}
        fetchPriority="high"
      />
      <canvas ref={canvas} />
    </div>
  );
}
