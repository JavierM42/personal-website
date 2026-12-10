import {
  MotionValue,
  useAnimationFrame,
  useReducedMotion,
} from "framer-motion";
import { FC, RefObject, useLayoutEffect, useRef } from "react";
import { ColorScheme } from "../useColorScheme";
import { Theme, themeClassName, themes } from "../useTheme";

/** What the blob shows */
export type LensContent =
  /** This page in another color scheme or theme */
  | { kind: "copy"; colorScheme: ColorScheme; theme: Theme }
  /** Another page, e.g. the other site */
  | { kind: "page"; url: string };

type Props = {
  /** The toggle's center, in viewport coordinates: where the blob starts */
  x: number;
  y: number;
  /** The cursor, which the blob's center leans toward as it grows */
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  /** Kept up to date with the blob's center, so a click can grow from it */
  centerRef: RefObject<{ x: number; y: number }>;
  /** The blob's size, animated by the caller so a click can read it */
  radius: MotionValue<number>;
  /** Shown inside the blob; read once, when it opens */
  content: LensContent;
  /** When the content can be shown: at once for a copy, on load for a page */
  onReady: () => void;
  /** False while shrinking back into the toggle */
  isOpen: boolean;
  /** When it's back inside the toggle, or the page scrolled under it */
  onClosed: () => void;
  /** The radius it shrinks back to */
  closedRadius: number;
};

/**
 * A blob that previews what a toggle leads to, in a fixed layer next to
 * <body>, cut to a wobbling blob with a mask. It shows either
 * - a copy of this page (a DOM snapshot, not a second React render),
 *   outside body.dark, so the copy can take the other scheme's real styles
 * - another page, in an iframe
 */
export const PreviewLens: FC<Props> = ({
  x,
  y,
  pointerX,
  pointerY,
  centerRef,
  radius,
  content,
  onReady,
  isOpen,
  onClosed,
  closedRadius,
}) => {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;

  useLayoutEffect(() => {
    // Made ahead, while the pointer rested on the button, if it could be
    const lens = takePreparedLens(content) ?? makeLens(content);
    const { layer } = lens;
    if (!layer.isConnected) document.documentElement.append(layer);
    // Lined up with the page as it is now
    const page = layer.querySelector<HTMLElement>(":scope > [data-page-copy]");
    if (page) {
      page.style.marginTop = `${-window.scrollY}px`;
      hidePreviewing(page);
    }
    lens.whenReady(() => onReadyRef.current());
    layerRef.current = layer;

    const close = () => onClosedRef.current();
    window.addEventListener("scroll", close, { passive: true });
    return () => {
      window.removeEventListener("scroll", close);
      layer.remove();
      layerRef.current = null;
    };
    // A new layer per preview: the page doesn't change while it's open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const center = useRef<{ x: number; y: number } | null>(null);
  const lastTime = useRef(0);

  useAnimationFrame((time) => {
    const layer = layerRef.current;
    if (!layer) return;
    const r = radius.get();
    if (!isOpen && r <= closedRadius + 0.5) {
      onClosedRef.current();
      return;
    }

    // Small, it stays behind the toggle; growing, it leans toward the cursor
    const follow = Math.min(1, Math.max(0, (r - closedRadius) / FOLLOW_AFTER));
    const target = {
      x: x + (pointerX.get() - x) * follow,
      y: y + (pointerY.get() - y) * follow,
    };
    // Trails the cursor a little, the same at any frame rate
    const elapsed = time - lastTime.current;
    lastTime.current = time;
    const ease =
      !center.current || shouldReduceMotion
        ? 1
        : 1 - Math.exp(-elapsed / FOLLOW_LAG_MS);
    const previous = center.current ?? target;
    center.current = {
      x: previous.x + (target.x - previous.x) * ease,
      y: previous.y + (target.y - previous.y) * ease,
    };
    centerRef.current = center.current;

    // Still blobby with reduced motion, but it doesn't wobble
    const path = blobPath(
      center.current.x,
      center.current.y,
      r,
      shouldReduceMotion ? 0 : time,
    );
    if (canBlurEdge()) layer.style.maskImage = blobMask(path, r);
    else layer.style.clipPath = `path("${path}")`;
  });

  return null;
};

type Lens = {
  key: string;
  layer: HTMLDivElement;
  /** Calls back once the content can be shown: at once, or when a page loads */
  whenReady: (callback: () => void) => void;
};

const keyOf = (content: LensContent) =>
  content.kind === "copy"
    ? `copy:${content.colorScheme}:${content.theme}`
    : `page:${content.url}`;

/**
 * The fixed layer with the blob's content, cut to nothing until the blob
 * draws itself: a copy of the page with the content's classes, or an iframe
 */
const makeLens = (content: LensContent): Lens => {
  const layer = document.createElement("div");
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  Object.assign(layer.style, {
    position: "fixed",
    inset: "0",
    width: "auto",
    overflow: "hidden",
    pointerEvents: "none",
    // Under the nav bar (z-40) and the contact dock (z-30), and under the
    // toggle, which rises to z-21 while previewing: it grows from behind it
    zIndex: "20",
    ...(canBlurEdge()
      ? {
          maskImage: "linear-gradient(transparent, transparent)",
          maskRepeat: "no-repeat",
          maskSize: "100% 100%",
        }
      : { clipPath: "circle(0)" }),
  });

  if (content.kind === "copy") {
    layer.className = document.body.className;
    layer.classList.add("color-scheme-lens");
    layer.classList.toggle("dark", content.colorScheme === "dark");
    for (const theme of themes) {
      const className = themeClassName(theme);
      if (className) {
        layer.classList.toggle(className, theme === content.theme);
      }
    }
    layer.append(pageCopy());
    return { key: keyOf(content), layer, whenReady: (callback) => callback() };
  }

  const frame = document.createElement("iframe");
  frame.src = content.url;
  frame.tabIndex = -1;
  Object.assign(frame.style, {
    width: "100%",
    height: "100%",
    border: "0",
    colorScheme: "normal",
  });
  let isLoaded = false;
  let onLoad: (() => void) | undefined;
  frame.addEventListener(
    "load",
    () => {
      isLoaded = true;
      onLoad?.();
    },
    { once: true },
  );
  layer.append(frame);
  return {
    key: keyOf(content),
    layer,
    whenReady: (callback) => {
      if (isLoaded) callback();
      else onLoad = callback;
    },
  };
};

/**
 * One lens made ahead of time. While the pointer rests on a button, before
 * the preview opens, its content is copied (and its styles worked out, or
 * its page loaded) when the browser is idle, so opening the preview
 * doesn't hold up the page.
 */
let prepared: {
  lens: Lens;
  isStale: boolean;
  observer: MutationObserver;
} | null = null;
let pendingPrepare: (() => void) | null = null;

/** Makes the lens for this content when the browser has a moment */
export const prepareLens = (content: LensContent, withinMs: number) => {
  const key = keyOf(content);
  if (prepared?.lens.key === key && !prepared.isStale) return;
  cancelPrepare();
  const make = () => {
    pendingPrepare = null;
    discardPreparedLens();
    const lens = makeLens(content);
    // Hidden: cut to nothing until the blob draws it
    document.documentElement.append(lens.layer);
    // A page that changes meanwhile (but not by the toggles' own hover
    // states, which the copy hides) needs a fresh copy
    const observer = new MutationObserver((records) => {
      if (!prepared) return;
      if (
        records.some(
          (record) =>
            !(record.target instanceof Element) ||
            !record.target.closest("[data-lens-source]"),
        )
      )
        prepared.isStale = true;
    });
    if (content.kind === "copy")
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributeFilter: ["class"],
      });
    prepared = { lens, isStale: false, observer };
  };
  // Safari has no requestIdleCallback
  if (typeof window.requestIdleCallback === "function") {
    const handle = requestIdleCallback(make, { timeout: withinMs });
    pendingPrepare = () => cancelIdleCallback(handle);
  } else {
    const handle = window.setTimeout(make, 0);
    pendingPrepare = () => clearTimeout(handle);
  }
};

const cancelPrepare = () => {
  pendingPrepare?.();
  pendingPrepare = null;
};

/** Drops a lens made ahead that wasn't used, e.g. when the pointer leaves */
export const discardPreparedLens = () => {
  cancelPrepare();
  if (!prepared) return;
  prepared.observer.disconnect();
  prepared.lens.layer.remove();
  prepared = null;
};

/** The lens made ahead for this content, if it's still current */
const takePreparedLens = (content: LensContent) => {
  cancelPrepare();
  const lens =
    prepared && !prepared.isStale && prepared.lens.key === keyOf(content)
      ? prepared.lens
      : null;
  if (lens) {
    prepared!.observer.disconnect();
    prepared = null;
  } else discardPreparedLens();
  return lens;
};

/**
 * The real toggle shows above the blob, so the copy's would only peek out.
 * Found by its place in the page, as the copy has the same tree.
 */
const hidePreviewing = (page: HTMLElement) => {
  for (const element of Array.from(
    document.body.querySelectorAll("[data-previewing]"),
  )) {
    let copy: Element | undefined = page;
    for (const index of pathFromBody(element)) copy = copy?.children[index];
    if (copy instanceof HTMLElement && copy.tagName === element.tagName)
      copy.style.visibility = "hidden";
  }
};

const pathFromBody = (element: Element) => {
  const path: number[] = [];
  for (
    let current: Element = element;
    current.parentElement && current !== document.body;
    current = current.parentElement
  )
    path.unshift(
      Array.prototype.indexOf.call(current.parentElement.children, current),
    );
  return path;
};

/**
 * A copy of the page as it is now, offset (when shown) by a margin, not a transform: a
 * transform would move the copy's fixed elements (the nav, the dock) away
 * from where the real ones are.
 */
const pageCopy = () => {
  const page = document.createElement("div");
  page.dataset.pageCopy = "";
  for (const child of Array.from(document.body.children)) {
    // Scripts stay out, but hold their place, so the copy's tree lines up
    page.append(
      child instanceof HTMLScriptElement
        ? document.createElement("template")
        : child.cloneNode(true),
    );
  }
  // Never shown, and big: the space scene's sources are most of the page
  for (const element of Array.from(page.querySelectorAll("[data-lens-skip]")))
    element.replaceChildren();
  // ids stay unique on the page; the copy is only looked at. Its SVG
  // gradients, clips and masks get names of their own, and its references to
  // them follow: the originals may not be drawn (e.g. another theme's scene
  // is display: none), and a gradient that isn't drawn doesn't paint.
  const renamed = new Map<string, string>();
  for (const element of Array.from(page.querySelectorAll("[id]"))) {
    if (element instanceof SVGElement) {
      renamed.set(element.id, `copy-${element.id}`);
      element.id = `copy-${element.id}`;
    } else {
      element.removeAttribute("id");
    }
  }
  if (renamed.size === 0) return page;
  // Only the attributes that can point at one
  const referrers = page.querySelectorAll(
    REFERENCE_ATTRIBUTES.map((name) => `svg [${name}*="#"]`).join(", "),
  );
  for (const element of Array.from(referrers)) {
    for (const { name, value } of Array.from(element.attributes)) {
      if (!value.includes("#")) continue;
      const updated = value.replace(
        /url\(#([^)]+)\)|^#(.+)$/,
        (match, urlId?: string, hrefId?: string) => {
          const id = renamed.get(urlId ?? hrefId ?? "");
          if (!id) return match;
          return urlId ? `url(#${id})` : `#${id}`;
        },
      );
      if (updated !== value) element.setAttribute(name, updated);
    }
  }
  return page;
};

/** Where an SVG element can refer to another by id */
const REFERENCE_ATTRIBUTES = [
  "fill",
  "stroke",
  "filter",
  "mask",
  "clip-path",
  "marker-start",
  "marker-mid",
  "marker-end",
  "style",
  "href",
  "xlink\\:href",
];

const POINTS = 6;
/** How much it has to grow, in px, before it fully follows the cursor */
const FOLLOW_AFTER = 120;
/** How far behind the cursor the center trails */
const FOLLOW_LAG_MS = 120;

/**
 * Firefox loads an SVG mask image asynchronously, so a mask that changes
 * every frame keeps dropping out. There it gets a hard-edged clip-path
 * instead. No CSS.supports check tells the two apart, hence the engine check.
 */
const canBlurEdge = () => !CSS.supports("-moz-appearance", "none");
/** How soft the blob's edge is at full size; smaller blobs get less */
const MAX_BLUR = 14;

/**
 * The blob as a mask: a white shape with a blurred edge, so the preview
 * fades into the page around it. A clip-path could only cut a hard edge.
 */
const blobMask = (path: string, radius: number) => {
  const blur = Math.min(MAX_BLUR, radius * 0.08);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${window.innerWidth}" height="${window.innerHeight}"><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur.toFixed(1)}"/></filter><path d="${path}" fill="white" filter="url(#b)"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

/** A closed, smooth blob around (x, y) whose edge wobbles over time */
const blobPath = (x: number, y: number, radius: number, time: number) => {
  const points = Array.from({ length: POINTS }, (_, i) => {
    const angle = (i / POINTS) * Math.PI * 2 + time * 0.0002;
    const wobble =
      1 +
      0.07 * Math.sin(time * 0.0018 + i * 2.1) +
      0.04 * Math.sin(time * 0.0031 + i * 1.3);
    return [
      x + Math.cos(angle) * radius * wobble,
      y + Math.sin(angle) * radius * wobble,
    ];
  });

  // Catmull-Rom through the points, as cubic Béziers
  const at = (i: number) => points[(i + POINTS) % POINTS];
  const round = (n: number) => n.toFixed(1);
  let path = `M ${round(at(0)[0])} ${round(at(0)[1])}`;
  for (let i = 0; i < POINTS; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    path += ` C ${round(c1[0])} ${round(c1[1])}, ${round(c2[0])} ${round(c2[1])}, ${round(p2[0])} ${round(p2[1])}`;
  }
  return `${path} Z`;
};
