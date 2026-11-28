import type React from 'react';

/**
 * Enables 2D keyboard navigation inside any <form>:
 * - Tab / Shift+Tab: move sequentially through every field in order
 * - ArrowUp / ArrowDown: move vertically to the nearest field above or below
 * - ArrowLeft / ArrowRight: move horizontally to the nearest field on the left or right
 *   (while preserving normal text cursor movement when editing inside an input/textarea)
 */
export function handleFormArrowNavigation(e: React.KeyboardEvent<HTMLFormElement>): void {
  const target = e.target as HTMLElement;
  const tag = target.tagName;
  const inputType = tag === 'INPUT' ? (target as HTMLInputElement).type : '';
  const isTextLike =
    (tag === 'INPUT' && inputType !== 'checkbox' && inputType !== 'radio') ||
    tag === 'TEXTAREA';

  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    if (isTextLike) {
      const el = target as HTMLInputElement | HTMLTextAreaElement;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const len = el.value?.length ?? 0;
      if (start !== null && end !== null && start === end) {
        if (e.key === 'ArrowLeft' && start > 0) return;
        if (e.key === 'ArrowRight' && end < len) return;
      } else if (start !== null && end !== null && start !== end) {
        return;
      }
    }
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    if (tag === 'TEXTAREA') return; // Preserve multiline ArrowUp/ArrowDown inside textareas
  } else if (e.key !== 'Tab') {
    return;
  }

  const form = e.currentTarget;
  const focusables = Array.from(
    form.querySelectorAll<HTMLElement>(
      'input:not([type="hidden"]):not([type="file"]):not([disabled]), textarea:not([disabled]), button:not([disabled]):not([data-skip-arrow]), select:not([disabled])',
    ),
  ).filter((el) => el.offsetParent !== null);

  const idx = focusables.indexOf(target);
  if (idx === -1 || focusables.length === 0) return;

  let nextEl: HTMLElement | undefined;

  if (e.key === 'Tab') {
    e.preventDefault();
    const step = e.shiftKey ? -1 : 1;
    const nextIdx = (idx + step + focusables.length) % focusables.length;
    nextEl = focusables[nextIdx];
  } else {
    const curRect = target.getBoundingClientRect();
    const curCx = curRect.left + curRect.width / 2;
    const curCy = curRect.top + curRect.height / 2;

    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const wantRight = e.key === 'ArrowRight';
      const sameRowCandidates = focusables
        .filter((el) => el !== target)
        .map((el) => {
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          return { el, cx, cy, dx: cx - curCx, dy: Math.abs(cy - curCy) };
        })
        .filter((c) => c.dy < 28 && (wantRight ? c.dx > 4 : c.dx < -4))
        .sort((a, b) => Math.abs(a.dx) - Math.abs(b.dx) || a.dy - b.dy);

      if (sameRowCandidates.length > 0) {
        e.preventDefault();
        nextEl = sameRowCandidates[0].el;
      } else {
        // Nothing on that side on the same row: prevent default only if not a text input
        if (!isTextLike) e.preventDefault();
        return;
      }
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const wantDown = e.key === 'ArrowDown';
      const verticalCandidates = focusables
        .filter((el) => el !== target)
        .map((el) => {
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const cy = r.top + r.height / 2;
          return { el, cx, cy, dy: cy - curCy, dx: Math.abs(cx - curCx) };
        })
        .filter((c) => (wantDown ? c.dy > 14 : c.dy < -14))
        .sort((a, b) => {
          const absDyA = Math.abs(a.dy);
          const absDyB = Math.abs(b.dy);
          // Prefer closest row first, then closest horizontal alignment on that row
          if (Math.abs(absDyA - absDyB) > 20) return absDyA - absDyB;
          return a.dx - b.dx;
        });

      if (verticalCandidates.length > 0) {
        e.preventDefault();
        nextEl = verticalCandidates[0].el;
      } else {
        e.preventDefault();
        return;
      }
    }
  }

  if (!nextEl) return;
  nextEl.focus();
  if (nextEl.tagName === 'INPUT' && (nextEl as HTMLInputElement).type === 'text') {
    (nextEl as HTMLInputElement).select?.();
  }
}
