import { h } from './dom';
import { icone, type NomeIcone } from './icones';

let pilha: HTMLElement | null = null;

const caixa = (): HTMLElement => {
  if (pilha?.isConnected) return pilha;
  pilha = h('div', { class: 'avisos', role: 'status', 'aria-live': 'polite' });
  document.body.append(pilha);
  return pilha;
};

export const avisar = (texto: string, nome: NomeIcone = 'check', ms = 2600): void => {
  const alvo = caixa();
  const item = h('div', { class: 'aviso' }, h('span', { class: 'aviso-icone' }, icone(nome, 'icone mini')), h('span', {}, texto));
  alvo.append(item);
  while (alvo.childElementCount > 3) alvo.firstElementChild?.remove();
  requestAnimationFrame(() => item.classList.add('visivel'));
  window.setTimeout(() => {
    item.classList.remove('visivel');
    item.addEventListener('transitionend', () => item.remove(), { once: true });
    window.setTimeout(() => item.remove(), 600);
  }, ms);
};
