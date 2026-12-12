export type CursorVariant =
  | "default"
  | "button"
  | "link"
  | "image"
  | "card"
  | "drag"
  | "text";

export interface CursorState {
  variant: CursorVariant;
  label: string | null;
  magneticElement: HTMLElement | null;
  magneticPull: number;
}

type CursorListener = (state: CursorState) => void;

const DEFAULT_CURSOR_STATE: CursorState = {
  variant: "default",
  label: null,
  magneticElement: null,
  magneticPull: 0,
};

let currentCursorState: CursorState = { ...DEFAULT_CURSOR_STATE };
const listeners = new Set<CursorListener>();

export function getCursorState(): CursorState {
  return currentCursorState;
}

export function setCursorState(next: Partial<CursorState>): void {
  const updated: CursorState = {
    variant: next.variant ?? currentCursorState.variant,
    label: next.label !== undefined ? next.label : currentCursorState.label,
    magneticElement:
      next.magneticElement !== undefined
        ? next.magneticElement
        : currentCursorState.magneticElement,
    magneticPull:
      next.magneticPull !== undefined
        ? next.magneticPull
        : currentCursorState.magneticPull,
  };

  if (
    updated.variant === currentCursorState.variant &&
    updated.label === currentCursorState.label &&
    updated.magneticElement === currentCursorState.magneticElement &&
    updated.magneticPull === currentCursorState.magneticPull
  ) {
    return;
  }

  currentCursorState = updated;
  listeners.forEach((listener) => listener(currentCursorState));
}

export function resetCursorState(): void {
  setCursorState(DEFAULT_CURSOR_STATE);
}

export function subscribeCursorState(listener: CursorListener): () => void {
  listeners.add(listener);
  listener(currentCursorState);
  return () => {
    listeners.delete(listener);
  };
}

const VALID_VARIANTS = new Set<CursorVariant>([
  "default",
  "button",
  "link",
  "image",
  "card",
  "drag",
  "text",
]);

/**
 * Resolves the appropriate cursor presentation and optional magnetic anchor
 * from any DOM EventTarget without forcing extra wrapper elements.
 */
export function resolveCursorTarget(target: EventTarget | null): CursorState {
  if (!(target instanceof Element)) {
    return { ...DEFAULT_CURSOR_STATE };
  }

  const magneticHost = target.closest<HTMLElement>("[data-magnetic='true']");

  // 1. Explicit text editing elements never get obscured
  if (
    target.closest(
      "input:not([type='button']):not([type='submit']):not([type='checkbox']):not([type='radio']), textarea, select, [contenteditable='true']"
    )
  ) {
    return {
      variant: "text",
      label: null,
      magneticElement: null,
      magneticPull: 0,
    };
  }

  // 2. Explicit declarative [data-cursor] wins over implicit heuristics
  const explicit = target.closest<HTMLElement>("[data-cursor]");
  if (explicit) {
    const rawVariant = explicit.dataset.cursor as CursorVariant | undefined;
    const variant: CursorVariant =
      rawVariant && VALID_VARIANTS.has(rawVariant) ? rawVariant : "default";
    const label = explicit.dataset.cursorLabel ?? getDefaultLabel(variant);
    const shouldMagnet =
      Boolean(magneticHost) || explicit.dataset.cursorMagnetic === "true";

    return {
      variant,
      label,
      magneticElement: magneticHost ?? (shouldMagnet ? explicit : null),
      magneticPull: shouldMagnet ? (variant === "button" ? 0.24 : 0.16) : 0,
    };
  }

  // 3. Semantic buttons and tabs
  const buttonEl = target.closest<HTMLElement>(
    "button, [role='button'], [role='tab']"
  );
  if (buttonEl && !buttonEl.hasAttribute("disabled")) {
    return {
      variant: "button",
      label: null,
      magneticElement: magneticHost ?? buttonEl,
      magneticPull: 0.22,
    };
  }

  // 4. Links (or CTA links wrapped in Magnetic)
  const linkEl = target.closest<HTMLElement>("a[href]");
  if (linkEl) {
    if (magneticHost) {
      return {
        variant: "button",
        label: null,
        magneticElement: magneticHost,
        magneticPull: 0.24,
      };
    }
    return {
      variant: "link",
      label: "OPEN",
      magneticElement: null,
      magneticPull: 0,
    };
  }

  // 5. Draggable items or interactive Three.js / schematic canvases
  const dragEl = target.closest<HTMLElement>(
    "[draggable='true'], canvas[data-interactive-canvas='true']"
  );
  if (dragEl) {
    return {
      variant: "drag",
      label: "INTERACT",
      magneticElement: null,
      magneticPull: 0,
    };
  }

  // 6. Portrait and editorial image frames
  const imageEl = target.closest<HTMLElement>(
    "img, .hero-portrait-frame, [data-cursor-image='true']"
  );
  if (imageEl) {
    return {
      variant: "image",
      label: "VIEW",
      magneticElement: null,
      magneticPull: 0,
    };
  }

  // 7. Interactive cards / spread surfaces
  const cardEl = target.closest<HTMLElement>(
    "[data-interactive-surface='true'], article"
  );
  if (cardEl) {
    return {
      variant: "card",
      label: null,
      magneticElement: null,
      magneticPull: 0,
    };
  }

  return { ...DEFAULT_CURSOR_STATE };
}

function getDefaultLabel(variant: CursorVariant): string | null {
  switch (variant) {
    case "image":
      return "VIEW";
    case "drag":
      return "DRAG";
    case "link":
      return "OPEN";
    default:
      return null;
  }
}
