import type { Contexto } from '../app/contexto';
import type { Rota } from '../app/estado';
import { caminho } from '../app/rotas';
import { ui, type ChaveTexto } from '../i18n/textos';
import { MARCA } from '../marca';
import { h, trocar } from './dom';
import { icone, logotipo } from './icones';

export const montarRodape = (ctx: Contexto): HTMLElement => {
  const { loja } = ctx;
  const rodape = h('footer', { class: 'rodape-site' });

  const atalho = (chave: ChaveTexto, rota: Rota): HTMLElement =>
    h(
      'a',
      {
        href: caminho(rota),
        onclick: (ev: Event) => {
          ev.preventDefault();
          ctx.navegar(rota);
        },
      },
      ui(chave),
    );

  const desenhar = (): void => {
    const e = loja.atual;
    trocar(
      rodape,
      h('div', { class: 'rodape-marca' }, h('span', { class: 'marca-quadro' }, logotipo()), h('strong', {}, MARCA.nome), h('span', { class: 'mono' }, MARCA.versao)),
      h(
        'nav',
        { class: 'rodape-nav', 'aria-label': ui('navEstudo') },
        atalho('navEstudo', { pagina: 'estudo', placa: null, lab: null, extra: null }),
        atalho('kickerFichas', { pagina: 'componentes', placa: null, lab: null, extra: null }),
        atalho('kickerGlossario', { pagina: 'glossario', placa: null, lab: null, extra: null }),
        atalho('kickerCalculadoras', { pagina: 'calculadoras', placa: null, lab: null, extra: null }),
      ),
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
