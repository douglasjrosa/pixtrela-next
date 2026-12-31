const REPAINT_TRANSFORM = "translateZ(0)";

export function readPageText(doc: Document): string {
  const body = doc.body;
  if (!body) return "";
  return (body.innerText || body.textContent || "").trim();
}

function repaintPage(body: HTMLElement | null): void {
  if (!body) return;
  const previousTransform = body.style.transform;
  body.style.transform = REPAINT_TRANSFORM;
  body.getBoundingClientRect();
  body.style.transform = previousTransform;
}

/** Reloads a blank page, or forces a repaint, after the screen wakes. */
export function recoverVisibleScreen(
  doc: Document,
  reload: () => void,
): void {
  if (doc.visibilityState !== "visible") return;
  if (readPageText(doc).length === 0) {
    reload();
    return;
  }
  repaintPage(doc.body);
}
