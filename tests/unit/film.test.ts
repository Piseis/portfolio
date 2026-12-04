import { describe, expect, it } from 'vitest';
import { CAPTIONS, CHAPTERS, CONTACT, PROJECTS, PROJECTS_INTRO, SECTION_LABELS, TITLES } from '../../src/content/film';
import { createRng, easeOutBack, smootherstep } from '../../src/film/core/math';
import { corridorEase, corridorVisibility, envelope, FQ, GOD_RANGES, P1, P2, parseRange, umap, unumap } from '../../src/film/core/timeline';
import { overlayStyle, restingProgress } from '../../src/film/overlays';
import { FILM_STRINGS } from '../../src/film/strings';
import { buildWorld } from '../../src/film/world';
import { activeChapter } from '../../src/film/chapters';
import { cardAt, coverAt, SNAP_AT } from '../../src/film/jump';
import { trail } from '../../src/film/jumps/hermes';
import { LANGS } from '../../src/i18n/config';

describe('math', () => {
  it('easeOutBack se pasa de 1 antes de asentarse (rebote)', () => {
    expect(easeOutBack(0)).toBeCloseTo(0);
    expect(easeOutBack(1)).toBeCloseTo(1);
    expect(Math.max(...[0.6, 0.7, 0.8, 0.9].map(easeOutBack))).toBeGreaterThan(1);
  });
  it('smootherstep fija extremos y centro', () => {
    expect(smootherstep(0)).toBe(0);
    expect(smootherstep(1)).toBe(1);
    expect(smootherstep(0.5)).toBe(0.5);
  });
  it('el generador es determinista', () => {
    const a = createRng(11), b = createRng(11);
    for (let i = 0; i < 50; i++) expect(a()).toBe(b());
  });
});

describe('línea de tiempo', () => {
  it('umap congela el tiempo de los dioses durante el pasillo de proyectos', () => {
    expect(umap(0)).toBe(0);
    expect(umap(P1)).toBeCloseTo(0.8);
    expect(umap((P1 + P2) / 2)).toBe(0.8);
    expect(umap(P2)).toBeCloseTo(0.8);
    expect(umap(1)).toBeCloseTo(1);
  });

  it('unumap es la inversa de umap fuera del pasillo', () => {
    for (const P of [0, 0.1, 0.3, 0.55, P2 + 0.01, 0.9, 1]) expect(unumap(umap(P))).toBeCloseTo(P);
  });

  it('la cámara del pasillo se detiene en cada pergamino y nunca retrocede', () => {
    for (const f of FQ) expect(corridorEase(f)).toBeCloseTo(f);
    // meseta: quieta un poco antes y después de cada parada (tras la última sigue hacia la puerta de luz)
    for (const f of FQ.slice(0, -1)) expect(corridorEase(f + 0.03)).toBeCloseTo(f, 2);
    for (const f of FQ.slice(1)) expect(corridorEase(f - 0.03)).toBeCloseTo(f, 2);
    expect(corridorEase(FQ.at(-1)! + 0.05)).toBeCloseTo(FQ.at(-1)! + 0.05);
    let prev = -1;
    for (let q = 0; q <= 1; q += 0.005) {
      const v = corridorEase(q);
      expect(v).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = v;
    }
  });

  it('el pasillo solo se ve entre P1 y P2', () => {
    expect(corridorVisibility(P1 - 0.05)).toBe(0);
    expect(corridorVisibility((P1 + P2) / 2)).toBe(1);
    expect(corridorVisibility(P2 + 0.05)).toBe(0);
  });

  it('los tramos de los dioses van seguidos y antes del pasillo (p < 0.8)', () => {
    const ranges = Object.values(GOD_RANGES);
    for (let i = 1; i < ranges.length; i++) expect(ranges[i]![0]).toBe(ranges[i - 1]![1]);
    expect(ranges.at(-1)![1]).toBeLessThanOrEqual(0.8);
  });

  it('envelope: corte seco con tramos de duración cero', () => {
    expect(envelope(0, parseRange('-1,0,0.04,0.062')).v).toBe(1);
    expect(envelope(0.07, parseRange('-1,0,0.04,0.062')).v).toBe(0);
  });
});

describe('overlays', () => {
  it('slam llega desde grande y con más desenfoque', () => {
    const r = parseRange('0.9,1,2,3');
    const s = overlayStyle('slam', r, 0.95, false);
    expect(s.transform).toMatch(/^scale\(1\.\d+\)$/);
    expect(s.filter).toMatch(/^blur\(/);
    expect(overlayStyle('slam', r, 0.9, false).transform).toBe('scale(2.2)');
  });
  it('movimiento reducido: solo opacidad', () => {
    const s = overlayStyle('rise', parseRange('0,0.1,0.5,0.6'), 0.05, true);
    expect(s.transform).toBe('none');
    expect(s.filter).toBe('none');
  });
  it('restingProgress cae en la meseta', () => {
    expect(restingProgress([0.936, 0.951, 2, 3])).toBeCloseTo(0.9755);
  });
});

describe('guion', () => {
  const ranges = [
    ...SECTION_LABELS,
    ...Object.values(TITLES),
    ...Object.values(PROJECTS_INTRO),
    ...Object.values(CONTACT),
    ...CAPTIONS.flatMap((c) => c.items),
  ].map((x) => x.r);

  it('todos los rangos son válidos y ordenados', () => {
    for (const s of ranges) {
      const [a, b, c, d] = parseRange(s);
      expect(a <= b && b <= c && c <= d, s).toBe(true);
    }
  });

  it('hay un pergamino por cada parada de la cámara', () => {
    expect(PROJECTS).toHaveLength(FQ.length);
  });

  it('Cronos dibuja un trabajo por cada puesto de la trayectoria, en todos los idiomas', () => {
    const jobs = CAPTIONS.find((c) => c.id === 'career')!.items.filter((i) => i.kind === 'job');
    for (const lang of LANGS) expect(FILM_STRINGS[lang].cronosJobs).toHaveLength(jobs.length);
  });

  it('no publica el email de un empleador', () => {
    expect(JSON.stringify({ CAPTIONS, PROJECTS, CONTACT })).not.toMatch(/avangenio\.com/);
  });
});

describe('world', () => {
  it('es determinista y con las cantidades del prototipo', () => {
    const w = buildWorld();
    expect(w).toEqual(buildWorld());
    expect([w.stars.length, w.dust.length, w.parts.length, w.clouds.length, w.rain.length, w.debris.length, w.cracks.length, w.bolts.length]).toEqual([420, 140, 160, 70, 260, 90, 11, 3]);
  });
  it('cada rayo baja de y=0 a y=1 y tiene 4 ramas', () => {
    for (const b of buildWorld().bolts) {
      expect(b.main[0]).toEqual([0, 0]);
      expect(b.main.at(-1)![1]).toBeCloseTo(1);
      expect(b.branches).toHaveLength(4);
    }
  });
});

describe('índice de secciones', () => {
  it('nueve secciones en orden, cada una dentro de la película y visible en su destino', () => {
    expect(CHAPTERS.map((c) => c.href)).toEqual([
      ...CAPTIONS.map((c) => `#sec-${c.id}`),
      '#projects-title',
      '#credits-title',
    ]);
    for (const [i, c] of CHAPTERS.entries()) {
      expect(c.from).toBeLessThan(c.at);
      expect(c.land).toBeGreaterThanOrEqual(c.from);
      expect(c.land).toBeLessThan(c.at);
      expect(c.at).toBeLessThanOrEqual(1);
      if (i > 0) expect(c.from).toBeGreaterThan(CHAPTERS[i - 1]!.at);
      // en su destino, la sección marcada es ella misma
      expect(activeChapter(CHAPTERS.map((x) => x.from), c.at)).toBe(i);
      for (const lang of LANGS) expect(c.label[lang]).toMatch(/^\d{2} — \S/);
    }
  });
  it('proyectos cae en el pasillo y contacto después de él', () => {
    const projects = CHAPTERS.at(-2)!, contact = CHAPTERS.at(-1)!;
    expect(projects.at).toBeGreaterThan(P1);
    expect(projects.at).toBeLessThan(P2);
    expect(contact.at).toBeGreaterThan(P2);
  });
  it('antes de la primera sección no hay ninguna marcada', () => {
    expect(activeChapter(CHAPTERS.map((x) => x.from), 0)).toBe(-1);
  });
});

describe('salto entre secciones', () => {
  it('la pantalla está tapada del todo cuando se salta, y destapada al principio y al final', () => {
    expect(coverAt(0)).toBe(0);
    expect(coverAt(SNAP_AT)).toBe(1);
    expect(coverAt(1)).toBe(0);
  });
  it('la cartela solo se ve alrededor del salto', () => {
    expect(cardAt(0)).toBe(0);
    expect(cardAt(SNAP_AT + 0.1)).toBe(1);
    expect(cardAt(1)).toBe(0);
  });
});

describe('estela de Hermes', () => {
  it('tapa toda la pantalla alrededor del salto y la deja libre al final', () => {
    for (const k of [SNAP_AT - 0.08, SNAP_AT, SNAP_AT + 0.1]) {
      const { head, tail } = trail(k);
      expect(head).toBeGreaterThan(1);
      expect(tail).toBeLessThan(0);
    }
    expect(trail(1).tail).toBeGreaterThan(1);
  });
});
