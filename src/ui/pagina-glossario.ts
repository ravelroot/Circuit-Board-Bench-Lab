import type { Contexto, Pagina } from '../app/contexto';
import type { Rota } from '../app/estado';
import { caminho } from '../app/rotas';
import { fichaPorId } from '../dados/estudo/componentes';
import { GLOSSARIO, termoPorId } from '../dados/estudo/glossario';
import type { TermoGlossario } from '../dados/tipos';
import { idiomaAtual, tr, ui } from '../i18n/textos';
import { h, trocar } from './dom';
import { topoEditorial } from './editorial';
import { icone } from './icones';

const normalizar = (v: string): string => v.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const inicial = (t: TermoGlossario): string => normalizar(tr(t.termo)).charAt(0).toUpperCase();

export const montarPaginaGlossario = (ctx: Contexto, destaque: string | null): Pagina => {
  const ir = (rota: Rota) => (ev: Event): void => {
    ev.preventDefault();
    ctx.navegar(rota);
  };
  const ordenados = [...GLOSSARIO].sort((a, b) => tr(a.termo).localeCompare(tr(b.termo), idiomaAtual() === 'pt' ? 'pt-BR' : 'en'));
  const letras = [...new Set(ordenados.map(inicial))];
  const campo = h('input', { class: 'glossario-filtro', type: 'search', placeholder: ui('filtrarTermos'), 'aria-label': ui('filtrarTermos'), autocomplete: 'off', spellcheck: 'false' });
  const lista = h('div', { class: 'glossario-lista' });
  const indiceLetras = h('nav', { class: 'glossario-letras mono', 'aria-label': ui('glossarioTitulo') });

  const item = (t: TermoGlossario): HTMLElement => {
    const ficha = fichaPorId(t.ficha);
    const relacionados = t.ver.map((id) => termoPorId(id)).filter((x) => x !== undefined);
    const rota: Rota = { pagina: 'glossario', placa: null, lab: null, extra: t.id };
    return h(
      'article',
      { class: `termo${t.id === destaque ? ' destacado' : ''}`, id: `termo-${t.id}` },
      h('h3', { class: 'termo-nome' }, h('a', { href: caminho(rota), onclick: ir(rota) }, tr(t.termo)), t.unidade ? h('span', { class: 'termo-unidade mono', title: ui('unidade') }, t.unidade) : null),
      h('p', { class: 'termo-definicao' }, tr(t.definicao)),
      relacionados.length || ficha
        ? h(
            'p',
            { class: 'termo-ver' },
            relacionados.length ? h('span', { class: 'mono' }, ui('verTambem')) : null,
            ...relacionados.map((r) => {
              const alvo: Rota = { pagina: 'glossario', placa: null, lab: null, extra: r.id };
              return h('a', { class: 'chip mini', href: caminho(alvo), onclick: ir(alvo) }, tr(r.termo));
            }),
            ficha
              ? h('a', { class: 'termo-ficha', href: caminho({ pagina: 'componentes', placa: null, lab: null, extra: ficha.id }), onclick: ir({ pagina: 'componentes', placa: null, lab: null, extra: ficha.id }) }, icone('chip', 'icone mini'), `${ui('verFicha')}: ${tr(ficha.nome)}`)
              : null,
          )
        : null,
    );
  };

  const desenhar = (): void => {
    const termos = normalizar(campo.value).split(/\s+/).filter(Boolean);
    const filtrados = ordenados.filter((t) => {
      const chave = normalizar([t.termo.pt, t.termo.en, t.definicao.pt, t.definicao.en, t.id].join(' '));
      return termos.every((x) => chave.includes(x));
    });
    if (!filtrados.length) {
      trocar(lista, h('p', { class: 'aviso-sem-labs' }, ui('nenhumTermo')));
      return;
    }
    const grupos = [...new Set(filtrados.map(inicial))].map((letra) =>
      h('section', { class: 'glossario-grupo', id: `letra-${letra}` }, h('h2', { class: 'glossario-letra mono' }, letra), ...filtrados.filter((t) => inicial(t) === letra).map(item)),
    );
    trocar(lista, ...grupos);
  };

  trocar(
    indiceLetras,
    ...letras.map((l) =>
      h(
        'a',
        {
          href: `#/glossario`,
          onclick: (ev: Event) => {
            ev.preventDefault();
            document.getElementById(`letra-${l}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          },
        },
        l,
      ),
    ),
  );
  campo.addEventListener('input', desenhar);
  desenhar();

  const el = h(
    'div',
    { class: 'pagina-glossario' },
    topoEditorial(1, ui('kickerGlossario'), ui('glossarioTitulo'), ui('glossarioResumo', { n: GLOSSARIO.length })),
    h('div', { class: 'glossario-barra' }, h('label', { class: 'glossario-busca' }, icone('busca', 'icone mini'), campo), indiceLetras),
    lista,
  );

  if (destaque) {
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`termo-${destaque}`)?.scrollIntoView({ block: 'center' })));
  }
  return { el, destruir: () => undefined };
};
