import type { Contexto, Pagina } from '../app/contexto';
import type { Rota } from '../app/estado';
import { caminho } from '../app/rotas';
import { CALCULADORAS, calculadoraPorId } from '../dados/estudo/calculadoras';
import { fichaPorId } from '../dados/estudo/componentes';
import { tr, ui } from '../i18n/textos';
import { h } from './dom';
import { revelar, topoEditorial } from './editorial';
import { montarCalculadora } from './estudo/calculadoras';
import { formula } from './estudo/formula';
import { icone } from './icones';

export const montarPaginaCalculadoras = (ctx: Contexto, destaque: string | null): Pagina => {
  const ir = (rota: Rota) => (ev: Event): void => {
    ev.preventDefault();
    ctx.navegar(rota);
  };
  const atalhos = h(
    'nav',
    { class: 'calc-atalhos chips', 'aria-label': ui('calculadorasTitulo') },
    ...CALCULADORAS.map((c) =>
      h(
        'a',
        {
          class: 'chip',
          href: caminho({ pagina: 'calculadoras', placa: null, lab: null, extra: c.id }),
          'aria-pressed': String(c.id === destaque),
          onclick: (ev: Event) => {
            ev.preventDefault();
            history.replaceState(null, '', caminho({ pagina: 'calculadoras', placa: null, lab: null, extra: c.id }));
            document.getElementById(`calc-${c.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          },
        },
        tr(c.titulo),
      ),
    ),
  );
  const cartoes = CALCULADORAS.map((c) => {
    const ficha = fichaPorId(c.ficha);
    const rotaFicha: Rota = { pagina: 'componentes', placa: null, lab: null, extra: ficha?.id ?? null };
    return revelar(
      h(
        'section',
        { class: `calc${c.id === destaque ? ' destacado' : ''}`, id: `calc-${c.id}`, 'aria-labelledby': `calc-titulo-${c.id}` },
        h('header', { class: 'calc-topo' }, h('span', { class: 'calc-icone' }, icone('calculadora', 'icone')), h('div', {}, h('h2', { id: `calc-titulo-${c.id}` }, tr(c.titulo)), h('p', {}, tr(c.resumo))), h('code', { class: 'calc-formula' }, ...formula(tr(c.formula)))),
        montarCalculadora(c.id),
        h('footer', { class: 'calc-rodape' }, h('p', {}, icone('lampada', 'icone mini'), tr(c.dica)), ficha ? h('a', { class: 'termo-ficha', href: caminho(rotaFicha), onclick: ir(rotaFicha) }, icone('chip', 'icone mini'), `${ui('verFicha')}: ${tr(ficha.nome)}`) : null),
      ),
    );
  });
  const el = h('div', { class: 'pagina-calculadoras' }, topoEditorial(1, ui('kickerCalculadoras'), ui('calculadorasTitulo'), ui('calculadorasResumo', { n: CALCULADORAS.length })), atalhos, h('div', { class: 'calcs' }, ...cartoes));
  if (calculadoraPorId(destaque)) {
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`calc-${destaque}`)?.scrollIntoView({ block: 'start' })));
  }
  return { el, destruir: () => undefined };
};
