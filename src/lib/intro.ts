/**
 * The opening sequence marks <html> with `intro-done` when the page is
 * revealed (an inline script in layout.tsx sets it immediately on repeat
 * visits and for reduced motion). Anything that should wait for the reveal
 * hooks in here.
 */
export const INTRO_DONE_EVENT = "intro:done";
export const INTRO_SEEN_KEY = "intro-seen";

export const isIntroDone = () =>
  typeof document !== "undefined" && document.documentElement.classList.contains("intro-done");

export const onIntroDone = (fn: () => void) => {
  if (isIntroDone()) {
    fn();
    return () => {};
  }
  window.addEventListener(INTRO_DONE_EVENT, fn, { once: true });
  return () => window.removeEventListener(INTRO_DONE_EVENT, fn);
};

export const markIntroDone = () => {
  const html = document.documentElement;
  if (html.classList.contains("intro-done")) return;
  html.classList.add("intro-done");
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {}
  window.dispatchEvent(new Event(INTRO_DONE_EVENT));
};

/** Weak device or Data Saver: lighter effects. Set on <html> by the boot script. */
export const isLite = () => typeof document !== "undefined" && document.documentElement.classList.contains("lite");

/**
 * Runs before first paint: flags weak devices as `lite`, and skips the intro
 * on repeat visits and for reduced motion.
 */
export const introBootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var n=navigator,c=n.connection;if((n.hardwareConcurrency||8)<=4||(n.deviceMemory||8)<=4||(c&&c.saveData))d.classList.add('lite')}catch(e){}try{if(sessionStorage.getItem('${INTRO_SEEN_KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('intro-done')}catch(e){d.classList.add('intro-done')}})();`;
