import type { Contexto } from '../app/contexto';
import { ui } from '../i18n/textos';
import { MARCA } from '../marca';
import { h, trocar } from './dom';
import { icone, logotipo } from './icones';

export const montarRodape = (ctx: Contexto): HTMLElement => {
  const { loja } = ctx;
  const rodape = h('footer', { class: 'rodape-site' });

  const desenhar = (): void => {
    const e = loja.atual;
    trocar(
      rodape,
      h('div', { class: 'rodape-marca' }, h('span', { class: 'marca-quadro' }, logotipo()), h('strong', {}, MARCA.nome), h('span', { class: 'mono' }, MARCA.versao)),
      h('p', { class: 'rodape-texto' }, ui('slogan'), ' · ', ui('progressoSalvo'), ' · ', e.feitos.length === 1 ? ui('labsConcluidosUm') : ui('labsConcluidos', { n: e.feitos.length })),
      h('a', { class: 'rodape-link', href: MARCA.repositorio, target: '_blank', rel: 'noopener noreferrer' }, icone('github', 'icone mini'), ui('codigoFonte')),
    );
  };

  desenhar();
  loja.assinar((e, a) => {
    if (e.idioma !== a.idioma || e.feitos !== a.feitos) desenhar();
  });
  return rodape;
};
