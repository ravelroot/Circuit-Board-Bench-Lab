import type { IconeLab } from '../dados/tipos';
import { MARCA } from '../marca';
import { s } from './dom';

const CAMINHOS = {
  busca: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z', 'm20 20-4-4'],
  teclado: ['M3 6h18v12H3z', 'M7 10h.01', 'M11 10h.01', 'M15 10h.01', 'M7 14h10'],
  ajustes: ['M4 7h10', 'M18 7h2', 'M16 5v4', 'M4 17h4', 'M12 17h8', 'M10 15v4', 'M4 12h2', 'M10 12h10', 'M8 10v4'],
  bandeira: ['M5 21V4', 'M5 4h11l-2 4 2 4H5'],
  fios: ['M4 18c3 0 3-6 8-6s5-6 8-6', 'M4 18h.01', 'M20 6h.01'],
  expandir: ['M4 9V4h5', 'M20 9V4h-5', 'M4 15v5h5', 'M20 15v5h-5'],
  github: [
    'M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21',
  ],
  globo: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M3 12h18', 'M12 3a14 14 0 0 1 0 18', 'M12 3a14 14 0 0 0 0 18'],
  paleta: ['M12 3a9 9 0 0 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.8-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z', 'M7.5 12.5h.01', 'M9.5 8h.01', 'M14.5 8h.01', 'M17 12h.01'],
  lua: ['M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z'],
  sol: ['M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M12 2v2', 'M12 20v2', 'm4.9 4.9 1.4 1.4', 'm17.7 17.7 1.4 1.4', 'M2 12h2', 'M20 12h2', 'm4.9 19.1 1.4-1.4', 'm17.7 6.3 1.4-1.4'],
  direita: ['m9 6 6 6-6 6'],
  esquerda: ['m15 6-6 6 6 6'],
  cima: ['m6 15 6-6 6 6'],
  fechar: ['M6 6l12 12', 'M18 6 6 18'],
  check: ['m5 12 4.5 4.5L19 7'],
  copiar: ['M9 9h11v11H9z', 'M5 15H4V4h11v1'],
  girar: ['M3 12a9 9 0 1 0 3-6.7', 'M3 4v5h5'],
  explodir: ['M12 3v5', 'm9 5 3 3 3-3', 'M12 21v-5', 'm9 19 3-3 3 3', 'M4 12h16'],
  centralizar: ['M4 9V4h5', 'M20 9V4h-5', 'M4 15v5h5', 'M20 15v5h-5', 'M12 12h.01'],
  mais: ['M12 5v14', 'M5 12h14'],
  menos: ['M5 12h14'],
  grade: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
  terminal: ['M4 5h16v14H4z', 'm7 10 3 2-3 2', 'M12 15h5'],
  led: ['M8 13V9a4 4 0 1 1 8 0v4', 'M6 13h12', 'M9 13v7', 'M15 13v5', 'M12 2v1', 'm18 4-1 1', 'm6 4 1 1'],
  botao: ['M5 9h14v10H5z', 'M9 9V6h6v3', 'M9 14h6'],
  tela: ['M3 5h18v12H3z', 'M8 21h8', 'M12 17v4', 'M7 9h6', 'M7 12h9'],
  wifi: ['M2 9a15 15 0 0 1 20 0', 'M5 12.5a10 10 0 0 1 14 0', 'M8.5 16a5 5 0 0 1 7 0', 'M12 19.5h.01'],
  cartao: ['M3 6h18v12H3z', 'M3 10h18', 'M7 15h4'],
  microfone: ['M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  bluetooth: ['m7 7 10 10-5 4V3l5 4L7 17'],
  som: ['M4 9v6h4l5 4V5L8 9H4Z', 'M16 9a4 4 0 0 1 0 6', 'M19 6a8 8 0 0 1 0 12'],
  motor: ['M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z', 'M12 12h.01', 'M2 12h5', 'M17 12h5'],
  regua: ['M3 16 16 3l5 5L8 21Z', 'm7 12 2 2', 'm10 9 2 2', 'm13 6 2 2'],
  termometro: ['M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0Z', 'M12 9v8'],
  servo: ['M4 8h12v10H4z', 'M16 13h4', 'M8 8V5h4', 'm12 5 6-2'],
  chip: ['M7 7h10v10H7z', 'M10 3v4', 'M14 3v4', 'M10 17v4', 'M14 17v4', 'M3 10h4', 'M3 14h4', 'M17 10h4', 'M17 14h4'],
  disco: ['M3 8h18v8H3z', 'M6 12h.01', 'M10 12h7'],
  memoria: ['M3 7h18v9H3z', 'M7 16v3', 'M11 16v3', 'M15 16v3', 'M7 10v3', 'M11 10v3', 'M15 10v3'],
  raio: ['M13 2 4 14h7l-1 8 9-12h-7Z'],
  onda: ['M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0'],
  pino: ['M8 3h8v6H8z', 'M12 9v12', 'M10 6h4'],
  chave: ['M4 16h4l8-6', 'M16 16h4', 'M4 16a1 1 0 1 0 0 .01'],
  etiqueta: ['M3 12V4h8l9 9-8 8-9-9Z', 'M7.5 8h.01'],
  alvo: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M12 12h.01'],
  ferro: ['m3 21 6-6', 'M9 15l2 2 9-9-2-2Z', 'm14 6 4 4', 'M5 19h.01'],
  lampada: ['M9 18h6', 'M10 21h4', 'M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.6 1 2.5h6c0-.9.2-1.7 1-2.5A6 6 0 0 0 12 3Z'],
  mao: ['M8 13V5a1.5 1.5 0 0 1 3 0v6', 'M11 11V4a1.5 1.5 0 0 1 3 0v7', 'M14 11V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 8-7 8-3 0-4.5-1.5-6-4l-1.5-2.6a1.5 1.5 0 0 1 2.6-1.5L8 15'],
  trocar: ['M7 4 3 8l4 4', 'M3 8h14', 'm17 20 4-4-4-4', 'M21 16H7'],
  livro: ['M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2V5Z', 'M4 20a2 2 0 0 0 2 2h13v-4', 'M9 7h6'],
  calculadora: ['M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z', 'M8 7h8v3H8z', 'M8 14h.01', 'M12 14h.01', 'M16 14h.01', 'M8 17.5h.01', 'M12 17.5h.01', 'M16 17.5h.01'],
  glossario: ['M4 19V5l5 14 5-14v14', 'M16 13h4', 'M16 17h4'],
  trilha: ['M5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', 'M19 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z', 'M7 18h7a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h7'],
  link: ['M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1', 'M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1'],
  imprimir: ['M7 9V3h10v6', 'M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2', 'M7 14h10v7H7z'],
  aviso: ['M12 3 2 20h20L12 3Z', 'M12 10v4', 'M12 17h.01'],
  multimetro: ['M6 2h12a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z', 'M8 5h8v5H8z', 'M12 17a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z', 'M12 14.5l1.4-1.4'],
  relogio: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
} as const;

export type NomeIcone = keyof typeof CAMINHOS | 'tocar' | 'pausar';

export const icone = (nome: NomeIcone | IconeLab, classe = 'icone'): SVGSVGElement => {
  const svg = s('svg', { class: classe, viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' });
  if (nome === 'tocar') {
    svg.append(s('path', { d: 'M7 4.5v15l12-7.5-12-7.5Z', fill: 'currentColor', stroke: 'none' }));
    return svg;
  }
  if (nome === 'pausar') {
    svg.append(s('rect', { x: 6, y: 5, width: 4, height: 14, fill: 'currentColor', stroke: 'none' }));
    svg.append(s('rect', { x: 14, y: 5, width: 4, height: 14, fill: 'currentColor', stroke: 'none' }));
    return svg;
  }
  for (const d of CAMINHOS[nome]) {
    svg.append(s('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  }
  return svg;
};

const caminhoGrade = (grade: readonly string[]): string => {
  const partes: string[] = [];
  grade.forEach((linha, y) => {
    let x = 0;
    while (x < linha.length) {
      if (linha[x] === '#') {
        const inicio = x;
        while (x < linha.length && linha[x] === '#') x++;
        partes.push(`M${inicio} ${y}h${x - inicio}v1h-${x - inicio}z`);
      } else {
        x++;
      }
    }
  });
  return partes.join('');
};

export const logotipo = (classe = 'logotipo'): SVGSVGElement => {
  const svg = s('svg', { class: classe, viewBox: '0 0 12 12', 'shape-rendering': 'crispEdges', 'aria-hidden': 'true', focusable: 'false' });
  svg.append(s('path', { d: caminhoGrade(MARCA.grade), fill: 'currentColor' }));
  return svg;
};
