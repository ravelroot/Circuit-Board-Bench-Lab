import { h } from './dom';
import { icone, type NomeIcone } from './icones';

export interface Recurso {
  readonly icone: NomeIcone;
  readonly titulo: string;
  readonly texto: string;
}

let observador: IntersectionObserver | null = null;

const vigiar = (): IntersectionObserver =>
  (observador ??= new IntersectionObserver(
    (entradas, obs) => {
      for (const e of entradas) {
        if (e.isIntersecting) e.target.classList.add('revelado');
        if (e.isIntersecting || !e.target.isConnected) obs.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
  ));

export const revelar = <T extends HTMLElement>(el: T): T => {
  if (typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return el;
  el.classList.add('revelar');
  vigiar().observe(el);
  return el;
};

export const kicker = (numero: number, texto: string): HTMLElement =>
  h('p', { class: 'kicker mono' }, h('span', { class: 'kicker-num' }, String(numero).padStart(2, '0')), h('i', { class: 'kicker-traco', 'aria-hidden': 'true' }), h('span', {}, texto));

export const listaRecursos = (recursos: readonly Recurso[]): HTMLElement =>
  h(
    'ul',
    { class: 'recursos' },
    ...recursos.map((r) => h('li', { class: 'recurso' }, h('span', { class: 'recurso-icone' }, icone(r.icone)), h('span', { class: 'recurso-texto' }, h('strong', {}, r.titulo), h('span', {}, r.texto)))),
  );

export const topoEditorial = (numero: number, rotulo: string, titulo: string, resumo: string, lado?: HTMLElement): HTMLElement =>
  revelar(
    h(
      'header',
      { class: `topo-editorial${lado ? ' com-lado' : ''}` },
      h('div', { class: 'topo-editorial-texto' }, kicker(numero, rotulo), h('h1', { class: 'topo-editorial-titulo' }, titulo), h('p', { class: 'topo-editorial-resumo' }, resumo)),
      lado ?? null,
    ),
  );
