import type { Simbolo } from '../../dados/tipos';
import { s } from '../dom';

type Peca = SVGElement;

const linha = (d: string, extra: Record<string, string> = {}): Peca => s('path', { d, ...extra });

const rotulo = (x: number, y: number, texto: string, ancora: 'start' | 'middle' | 'end' = 'middle'): Peca => s('text', { x, y, 'text-anchor': ancora, class: 'simbolo-rotulo' }, texto);

const seta = (x1: number, y1: number, x2: number, y2: number): Peca[] => {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const a = 5;
  const p1 = `${x2 - a * Math.cos(ang - 0.45)},${y2 - a * Math.sin(ang - 0.45)}`;
  const p2 = `${x2 - a * Math.cos(ang + 0.45)},${y2 - a * Math.sin(ang + 0.45)}`;
  return [linha(`M${x1} ${y1} L${x2} ${y2}`), s('polygon', { points: `${x2},${y2} ${p1} ${p2}`, class: 'simbolo-cheio' })];
};

const zigue = (x: number, y: number, largura: number): string => {
  const passo = largura / 6;
  const pontos = Array.from({ length: 6 }, (_, i) => `L${x + passo * (i + 0.5)} ${y + (i % 2 === 0 ? -7 : 7)}`).join(' ');
  return `M${x} ${y} ${pontos} L${x + largura} ${y}`;
};

const DESENHOS: Record<Simbolo, () => Peca[]> = {
  resistor: () => [linha('M8 40 H38'), linha(zigue(38, 40, 44)), linha('M82 40 H112'), rotulo(60, 22, 'R')],
  capacitor: () => [linha('M8 40 H54'), linha('M54 24 V56'), linha('M70 24 Q62 40 70 56'), linha('M70 40 H112'), rotulo(44, 24, '+'), rotulo(60, 74, 'C')],
  indutor: () => [linha('M8 40 H30'), linha('M30 40 a7.5 7.5 0 0 1 15 0 a7.5 7.5 0 0 1 15 0 a7.5 7.5 0 0 1 15 0 a7.5 7.5 0 0 1 15 0'), linha('M90 40 H112'), rotulo(60, 22, 'L')],
  diodo: () => [linha('M8 40 H46'), s('polygon', { points: '46,26 46,54 72,40', class: 'simbolo-vazio' }), linha('M72 24 V56'), linha('M72 40 H112'), rotulo(30, 30, 'A'), rotulo(90, 30, 'K')],
  led: () => [
    linha('M8 46 H46'),
    s('polygon', { points: '46,32 46,60 72,46', class: 'simbolo-vazio' }),
    linha('M72 30 V62'),
    linha('M72 46 H112'),
    ...seta(60, 26, 72, 12),
    ...seta(70, 30, 82, 16),
    rotulo(30, 36, 'A'),
    rotulo(92, 36, 'K'),
  ],
  npn: () => [
    s('circle', { cx: 66, cy: 40, r: 24, class: 'simbolo-vazio' }),
    linha('M14 40 H58'),
    linha('M58 26 V54'),
    linha('M58 33 L76 22 V8'),
    linha('M58 47 L76 58 V72'),
    s('polygon', { points: '76,58 66,57 71,50', class: 'simbolo-cheio' }),
    rotulo(22, 34, 'B'),
    rotulo(86, 12, 'C', 'start'),
    rotulo(86, 72, 'E', 'start'),
  ],
  nmos: () => [
    s('circle', { cx: 66, cy: 40, r: 26, class: 'simbolo-vazio' }),
    linha('M14 54 H52 V26'),
    linha('M60 24 V30 M60 37 V43 M60 50 V56'),
    linha('M60 27 H78 V8'),
    linha('M60 53 H78 V72'),
    linha('M60 40 H78 V53'),
    s('polygon', { points: '61,40 69,35 69,45', class: 'simbolo-cheio' }),
    rotulo(22, 48, 'G'),
    rotulo(88, 12, 'D', 'start'),
    rotulo(88, 72, 'S', 'start'),
  ],
  potenciometro: () => [linha('M8 34 H38'), linha(zigue(38, 34, 44)), linha('M82 34 H112'), ...seta(60, 70, 60, 44), rotulo(22, 26, '1'), rotulo(98, 26, '3'), rotulo(72, 70, '2', 'start')],
  ldr: () => [
    s('circle', { cx: 60, cy: 44, r: 24, class: 'simbolo-vazio' }),
    linha('M8 44 H38'),
    linha(zigue(38, 44, 44)),
    linha('M82 44 H112'),
    ...seta(30, 6, 44, 22),
    ...seta(44, 2, 56, 18),
  ],
  botao: () => [linha('M8 50 H38'), s('circle', { cx: 40, cy: 50, r: 2.5, class: 'simbolo-cheio' }), s('circle', { cx: 80, cy: 50, r: 2.5, class: 'simbolo-cheio' }), linha('M80 50 H112'), linha('M34 36 H86'), linha('M60 36 V16 M50 16 H70'), rotulo(60, 74, 'SW')],
  rele: () => [
    s('rect', { x: 10, y: 26, width: 30, height: 28, class: 'simbolo-vazio' }),
    linha('M14 54 L36 26'),
    linha('M25 26 V8 M25 54 V72'),
    linha('M42 40 H58', { 'stroke-dasharray': '4 4' }),
    linha('M74 72 V52 L100 30'),
    s('circle', { cx: 100, cy: 24, r: 2.5, class: 'simbolo-cheio' }),
    s('circle', { cx: 100, cy: 56, r: 2.5, class: 'simbolo-cheio' }),
    linha('M100 21 V8 M100 59 V72'),
    rotulo(66, 76, 'COM', 'end'),
    rotulo(108, 12, 'NF', 'start'),
    rotulo(108, 70, 'NA', 'start'),
  ],
  regulador: () => [
    s('rect', { x: 34, y: 18, width: 52, height: 36, rx: 3, class: 'simbolo-vazio' }),
    linha('M4 36 H34 M86 36 H116 M60 54 V76'),
    rotulo(40, 40, 'IN', 'start'),
    rotulo(80, 40, 'OUT', 'end'),
    rotulo(60, 51, 'GND'),
  ],
  cristal: () => [linha('M8 40 H42'), linha('M42 24 V56 M78 24 V56'), s('rect', { x: 50, y: 22, width: 20, height: 36, class: 'simbolo-vazio' }), linha('M78 40 H112'), rotulo(60, 74, 'Y')],
  buzzer: () => [linha('M30 54 H90'), linha('M34 54 A26 26 0 0 1 86 54'), linha('M44 54 V74 M76 54 V74'), rotulo(36, 74, '+', 'end'), rotulo(84, 74, '−', 'start')],
};

export const simbolo = (tipo: Simbolo, titulo: string): SVGSVGElement => {
  const svg = s('svg', { class: 'simbolo', viewBox: '0 0 120 80', role: 'img', 'aria-label': titulo });
  svg.append(s('title', {}, titulo), ...DESENHOS[tipo]());
  return svg;
};
