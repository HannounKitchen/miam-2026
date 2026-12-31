/**
 * Glisser un article de la liste de courses vers un autre rayon.
 * Au doigt : rester appuyé, puis glisser (un doigt qui bouge tout de suite fait défiler la page, comme d'habitude).
 * À la souris : glisser directement.
 * Les articles portent data-drag-id, les rayons data-aisle.
 */
export type AisleDrag = { id: string; x: number; y: number; over: string | null };

export const HOLD_MS = 380;
const TOUCH_SLOP = 10; // au-delà, avant la fin de l'appui long, c'est un défilement
const MOUSE_SLOP = 5;
const EDGE = 100; // zone, en haut et en bas de l'écran, qui fait défiler la page pendant le glisser

export function attachAisleDrag(
  root: HTMLElement,
  { onChange, onDrop }: { onChange: (d: AisleDrag | null) => void; onDrop: (id: string, aisle: string) => void },
): () => void {
  const doc = root.ownerDocument;
  const win = doc.defaultView!;
  let press: { id: string; x: number; y: number; mouse: boolean } | null = null;
  let drag: AisleDrag | null = null;
  let hold: ReturnType<typeof setTimeout> | undefined;
  let scroller: ReturnType<typeof setInterval> | undefined;
  let swallow = false; // le « clic » qui suit un glisser ne doit ni cocher ni ouvrir l'article

  const aisleAt = (x: number, y: number) => doc.elementFromPoint(x, y)?.closest("[data-aisle]")?.getAttribute("data-aisle") ?? null;

  const autoScroll = () => {
    if (!drag) return;
    const above = EDGE - drag.y;
    const below = drag.y - (win.innerHeight - EDGE);
    const step = above > 0 ? -Math.ceil(above / 7) : below > 0 ? Math.ceil(below / 7) : 0;
    if (!step) return;
    win.scrollBy({ top: step, behavior: "instant" });
    drag = { ...drag, over: aisleAt(drag.x, drag.y) };
    onChange(drag);
  };

  const start = () => {
    if (!press || drag) return;
    clearTimeout(hold);
    (doc.activeElement as HTMLElement | null)?.blur?.(); // ferme (et enregistre) une saisie en cours
    drag = { id: press.id, x: press.x, y: press.y, over: aisleAt(press.x, press.y) };
    scroller = setInterval(autoScroll, 16);
    onChange(drag);
  };

  const reset = () => {
    clearTimeout(hold);
    clearInterval(scroller);
    press = null;
    if (drag) {
      drag = null;
      onChange(null);
    }
  };

  const down = (target: EventTarget | null, x: number, y: number, mouse: boolean) => {
    reset();
    swallow = false;
    if ((target as Element | null)?.closest?.("[data-no-drag]")) return; // la case à cocher : un toucher reste un toucher
    const id = (target as Element | null)?.closest?.("[data-drag-id]")?.getAttribute("data-drag-id");
    if (!id) return;
    press = { id, x, y, mouse };
    if (!mouse) hold = setTimeout(start, HOLD_MS);
  };

  /** Renvoie true tant qu'un glisser est en cours (la page ne doit alors pas défiler d'elle-même). */
  const move = (x: number, y: number) => {
    if (!press) return false;
    if (!drag) {
      const far = Math.hypot(x - press.x, y - press.y);
      if (!press.mouse) {
        if (far > TOUCH_SLOP) reset();
        return false;
      }
      if (far <= MOUSE_SLOP) return false;
      start();
    }
    drag = { ...drag!, x, y, over: aisleAt(x, y) };
    onChange(drag);
    return true;
  };

  /** Renvoie true si on vient de terminer un glisser. */
  const up = () => {
    const d = drag;
    reset();
    if (!d) return false;
    swallow = true;
    setTimeout(() => (swallow = false), 50);
    if (d.over) onDrop(d.id, d.over);
    return true;
  };

  const touchStart = (e: TouchEvent) => {
    if (e.touches.length > 1) return reset();
    down(e.target, e.touches[0].clientX, e.touches[0].clientY, false);
  };
  const touchMove = (e: TouchEvent) => {
    if (move(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault();
  };
  const touchEnd = (e: TouchEvent) => {
    if (up() && e.cancelable) e.preventDefault();
  };
  const mouseDown = (e: MouseEvent) => {
    // après un toucher, le navigateur imite la souris : ne pas écraser l'appui en cours
    if (e.button === 0 && !press) down(e.target, e.clientX, e.clientY, true);
  };
  const mouseMove = (e: MouseEvent) => {
    if (press?.mouse && move(e.clientX, e.clientY)) e.preventDefault();
  };
  const mouseUp = () => {
    if (press?.mouse) up();
  };
  const click = (e: Event) => {
    if (!swallow) return;
    swallow = false;
    e.preventDefault();
    e.stopPropagation();
  };
  const menu = (e: Event) => {
    if ((e.target as Element).closest?.("[data-drag-id]")) e.preventDefault(); // pas de menu à l'appui long
  };
  const key = (e: KeyboardEvent) => {
    if (e.key === "Escape") reset();
  };

  root.addEventListener("touchstart", touchStart, { passive: true });
  root.addEventListener("touchmove", touchMove, { passive: false });
  root.addEventListener("touchend", touchEnd, { passive: false });
  root.addEventListener("touchcancel", reset);
  root.addEventListener("mousedown", mouseDown);
  root.addEventListener("click", click, true);
  root.addEventListener("contextmenu", menu);
  win.addEventListener("mousemove", mouseMove);
  win.addEventListener("mouseup", mouseUp);
  win.addEventListener("keydown", key);
  return () => {
    reset();
    root.removeEventListener("touchstart", touchStart);
    root.removeEventListener("touchmove", touchMove);
    root.removeEventListener("touchend", touchEnd);
    root.removeEventListener("touchcancel", reset);
    root.removeEventListener("mousedown", mouseDown);
    root.removeEventListener("click", click, true);
    root.removeEventListener("contextmenu", menu);
    win.removeEventListener("mousemove", mouseMove);
    win.removeEventListener("mouseup", mouseUp);
    win.removeEventListener("keydown", key);
  };
}
