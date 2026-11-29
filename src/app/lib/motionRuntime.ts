/**
 * Animation runtime: GSAP and Lenis smooth scrolling.
 *
 * Nothing here imports GSAP or Lenis statically, so neither library is in the bundle that
 * has to load before the hero can paint. Root starts the runtime once the browser is idle.
 * Until it has loaded, and whenever it can't load, callers fall back to the plain, instant
 * behaviour the site had before — every animation is an enhancement, never a requirement.
 */
import type { gsap as GsapInstance } from "gsap";
import type Lenis from "lenis";

export interface MotionRuntime {
  gsap: typeof GsapInstance;
}

export type Timeline = ReturnType<MotionRuntime["gsap"]["timeline"]>;

let runtime: MotionRuntime | null = null;
let loading: Promise<MotionRuntime> | null = null;
let lenis: Lenis | null = null;

/** Loads GSAP once; every caller shares the same promise and the same instance. */
export function loadMotion(): Promise<MotionRuntime> {
  loading ??= import("gsap")
    .then(({ gsap }) => {
      runtime = { gsap };
      return runtime;
    })
    .catch((error: unknown) => {
      loading = null; // let a later call retry, e.g. after a flaky connection recovers
      throw error;
    });
  return loading;
}

/** The runtime once it has loaded, otherwise null — callers then skip the animation. */
export function motionRuntime(): MotionRuntime | null {
  return runtime;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Starts Lenis on devices with a mouse or trackpad. Lenis leaves touch scrolling native
 * anyway, so on phones it would only cost a frame loop; people who prefer reduced motion
 * keep native scrolling too. GSAP's ticker drives Lenis (`autoRaf: false`) so scroll-linked
 * animations read the scroll position from the same frame Lenis wrote it in.
 * Returns a function that stops Lenis and hands scrolling back to the browser.
 */
export function startSmoothScroll(): () => void {
  if (prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};

  let stopped = false;
  let teardown = () => {};
  Promise.all([import("lenis"), loadMotion()])
    .then(([{ default: LenisClass }, { gsap }]) => {
      if (stopped) return;
      const instance = new LenisClass({ autoRaf: false });
      const tick = (time: number) => instance.raf(time * 1000); // the ticker counts seconds, Lenis wants ms
      gsap.ticker.add(tick);
      // Without this GSAP slows its clock after a long frame and scrubbed animations drift behind the scroll.
      gsap.ticker.lagSmoothing(0);
      lenis = instance;
      teardown = () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33); // GSAP's default
        instance.destroy();
        if (lenis === instance) lenis = null;
      };
    })
    .catch(() => {
      // Native scrolling keeps working; smoothing is optional.
    });

  return () => {
    stopped = true;
    teardown();
  };
}

/** Jumps to the top after a page change, cancelling any momentum Lenis still has. */
export function scrollToTop(): void {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

/** Scrolls to an in-page target. Both paths honour the sticky header's scroll-padding-top. */
export function scrollToElement(element: HTMLElement): void {
  if (lenis) lenis.scrollTo(element, { force: true });
  else element.scrollIntoView({ block: "start" });
}
