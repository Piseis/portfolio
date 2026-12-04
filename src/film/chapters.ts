/**
 * Menú «Secciones» del HUD. Sin JS es un <details> con anclas al documento lineal. Con la película, cada
 * enlace pide al motor un salto (ver jump.ts) a su sección: `data-land` (donde aterriza) y `data-at` (donde
 * se ve del todo), en scroll real P. Marca la sección actual con aria-current (`data-from`: P en el que empieza).
 */

/** Lo que el motor necesita para saltar a una sección. */
export interface ChapterJump { at: number; land: number; label: { num: string; name: string } }

interface Link extends ChapterJump { el: HTMLAnchorElement; from: number }

export interface Chapters {
  /** marca la sección en la que está el scroll real `P` */
  update(P: number): void;
  destroy(): void;
}

/** Índice de la última sección que ya ha empezado en `P` (-1 antes de la primera). */
export function activeChapter(froms: readonly number[], P: number): number {
  let k = -1;
  for (let i = 0; i < froms.length; i++) if (P >= froms[i]!) k = i;
  return k;
}

export function bindChapters(root: HTMLElement, goTo: (ch: ChapterJump, target: HTMLElement | null) => void): Chapters | null {
  const menu = root.querySelector<HTMLDetailsElement>('[data-chapters]');
  if (!menu) return null;
  const links: Link[] = Array.from(menu.querySelectorAll<HTMLAnchorElement>('a[data-at]')).map((el) => ({
    el,
    at: Number(el.dataset.at),
    land: Number(el.dataset.land),
    from: Number(el.dataset.from),
    label: {
      num: el.querySelector('[data-num]')?.textContent?.trim() ?? '',
      name: el.querySelector('[data-name]')?.textContent?.trim() ?? el.textContent?.trim() ?? '',
    },
  }));
  const froms = links.map((l) => l.from);
  let current = -2;

  const close = (focusSummary: boolean) => {
    if (!menu.open) return;
    menu.open = false;
    if (focusSummary) menu.querySelector('summary')?.focus();
  };

  const onClick = (e: MouseEvent) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-at]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = links.find((l) => l.el === a);
    if (!link) return;
    e.preventDefault();
    close(false);
    goTo(link, document.getElementById(decodeURIComponent(a.hash.slice(1))));
  };
  // El enlace al formulario es un ancla normal: solo cerrar el menú.
  const onFormClick = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('a:not([data-at])')) close(false);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && menu.open) {
      e.preventDefault();
      close(true);
    }
  };
  const onOutside = (e: PointerEvent) => {
    if (menu.open && !menu.contains(e.target as Node)) close(false);
  };
  const onFocusOut = (e: FocusEvent) => {
    if (menu.open && e.relatedTarget instanceof Node && !menu.contains(e.relatedTarget)) close(false);
  };

  menu.addEventListener('click', onClick);
  menu.addEventListener('click', onFormClick);
  menu.addEventListener('keydown', onKey);
  menu.addEventListener('focusout', onFocusOut);
  document.addEventListener('pointerdown', onOutside);

  return {
    update(P) {
      const k = activeChapter(froms, P);
      if (k === current) return;
      current = k;
      links.forEach((l, i) => (i === k ? l.el.setAttribute('aria-current', 'location') : l.el.removeAttribute('aria-current')));
    },
    destroy() {
      menu.removeEventListener('click', onClick);
      menu.removeEventListener('click', onFormClick);
      menu.removeEventListener('keydown', onKey);
      menu.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('pointerdown', onOutside);
    },
  };
}
