import type { Contexto, Pagina } from '../app/contexto';
import { vigiar } from '../app/contexto';
import type { Rota } from '../app/estado';
import { caminho } from '../app/rotas';
import { calculadoraPorId } from '../dados/estudo/calculadoras';
import { fichaPorId, FICHAS } from '../dados/estudo/componentes';
import { termoPorId } from '../dados/estudo/glossario';
import { ETAPAS } from '../dados/estudo/trilha';
import { placaPorId } from '../dados/placas';
import type { CategoriaComponente, FichaComponente } from '../dados/tipos';
import { tr, ui, type ChaveTexto } from '../i18n/textos';
import { avisar } from './aviso';
import { copiarTexto, h, trocar } from './dom';
import { kicker, revelar, topoEditorial } from './editorial';
import { placaDeEstudo } from '../dados/estudo/placas';
import { montarPeca3d } from './estudo/peca3d';
import { formula } from './estudo/formula';
import { simbolo } from './estudo/simbolos';
import { icone } from './icones';
import { miniatura } from './kicad/miniaturas';

const CATEGORIAS: readonly (readonly [CategoriaComponente, ChaveTexto])[] = [
  ['passivo', 'categoriaPassivo'],
  ['semicondutor', 'categoriaSemicondutor'],
  ['eletromecanico', 'categoriaEletromecanico'],
  ['integrado', 'categoriaIntegrado'],
];

const etapasDaFicha = (id: string): string[] => ETAPAS.filter((e) => e.tipo === 'ficha' && e.alvo === id).map((e) => e.id);

export const fichaEstudada = (id: string, estudo: readonly string[]): boolean => {
  const ids = etapasDaFicha(id);
  return ids.length > 0 && ids.every((x) => estudo.includes(x));
};

const ligar = (ctx: Contexto, rota: Rota, classe: string, ...filhos: (Node | string | null)[]): HTMLAnchorElement =>
  h('a', { class: classe, href: caminho(rota), onclick: (ev: Event) => { ev.preventDefault(); ctx.navegar(rota); } }, ...filhos);

const rotaFicha = (id: string | null): Rota => ({ pagina: 'componentes', placa: null, lab: null, extra: id });

const indice = (ctx: Contexto): HTMLElement => {
  const grupos = CATEGORIAS.map(([cat, chave]) => {
    const fichas = FICHAS.filter((f) => f.categoria === cat);
    if (!fichas.length) return null;
    return revelar(
      h(
        'section',
        { class: 'fichas-grupo' },
        h('h2', { class: 'fichas-grupo-titulo' }, ui(chave), h('span', { class: 'mono' }, String(fichas.length))),
        h(
          'div',
          { class: 'fichas-grade' },
          ...fichas.map((f) =>
            ligar(
              ctx,
              rotaFicha(f.id),
              `ficha-cartao${fichaEstudada(f.id, ctx.loja.atual.estudo) ? ' estudada' : ''}`,
              h('span', { class: 'ficha-cartao-imagem' }, miniatura(placaDeEstudo(f)), h('span', { class: 'ficha-cartao-simbolo' }, simbolo(f.simbolo, tr(f.nome)))),
              h('span', { class: 'ficha-cartao-texto' }, h('span', { class: 'ficha-cartao-sigla mono' }, f.sigla), h('strong', {}, tr(f.nome)), h('span', {}, tr(f.resumo))),
              fichaEstudada(f.id, ctx.loja.atual.estudo) ? h('span', { class: 'ficha-selo mono' }, icone('check', 'icone mini'), ui('estudada')) : null,
            ),
          ),
        ),
      ),
    );
  });
  return h('div', { class: 'pagina-fichas' }, topoEditorial(1, ui('kickerFichas'), ui('fichasTitulo'), ui('fichasResumo', { n: FICHAS.length })), ...grupos);
};

const bloco = (titulo: string, nomeIcone: Parameters<typeof icone>[0] | null, ...filhos: (Node | null)[]): HTMLElement =>
  revelar(h('section', { class: 'ficha-bloco' }, h('h2', { class: 'ficha-bloco-titulo' }, nomeIcone ? icone(nomeIcone, 'icone mini') : null, titulo), ...filhos));

const ficha = (ctx: Contexto, f: FichaComponente): Pagina => {
  const i = FICHAS.indexOf(f);
  const anterior = FICHAS[(i - 1 + FICHAS.length) % FICHAS.length]!;
  const seguinte = FICHAS[(i + 1) % FICHAS.length]!;
  const peca = montarPeca3d(f);
  const calc = calculadoraPorId(f.calculadora);
  const placas = f.placas.map((id) => placaPorId(id)).filter((p) => p !== undefined);
  const termos = f.termos.map((id) => termoPorId(id)).filter((x) => x !== undefined);
  const etapas = etapasDaFicha(f.id);

  const acoes = h('div', { class: 'ficha-acoes' });
  const desenharAcoes = (): void => {
    const estudada = fichaEstudada(f.id, ctx.loja.atual.estudo);
    trocar(
      acoes,
      etapas.length
        ? h(
            'button',
            {
              class: `botao${estudada ? '' : ' destaque'}`,
              type: 'button',
              'aria-pressed': String(estudada),
              onclick: () => {
                const atual = ctx.loja.atual.estudo;
                const novo = estudada ? atual.filter((x) => !etapas.includes(x)) : [...new Set([...atual, ...etapas])];
                ctx.loja.alterar({ estudo: novo });
                if (!estudada) avisar(`${ui('etapaConcluida')} · ${tr(f.nome)}`);
              },
            },
            icone('check', 'icone mini'),
            estudada ? ui('estudada') : ui('marcarEstudada'),
          )
        : null,
      h(
        'button',
        {
          class: 'botao',
          type: 'button',
          onclick: () => void copiarTexto(location.href).then((ok) => ok && avisar(ui('linkCopiado'), 'link')),
        },
        icone('link', 'icone mini'),
        ui('copiarLink'),
      ),
      h('button', { class: 'botao', type: 'button', onclick: () => window.print() }, icone('imprimir', 'icone mini'), ui('imprimirFicha')),
    );
  };
  desenharAcoes();
  vigiar(ctx.loja, acoes, (e, a) => {
    if (e.estudo !== a.estudo) desenharAcoes();
  });

  const lado = h('figure', { class: 'ficha-simbolo' }, simbolo(f.simbolo, `${ui('simboloEsquematico')} · ${tr(f.nome)}`), h('figcaption', { class: 'mono' }, ui('simboloEsquematico')));

  const el = h(
    'div',
    { class: 'pagina-ficha' },
    ligar(ctx, rotaFicha(null), 'voltar mono', icone('esquerda', 'icone mini'), ui('todasFichas')),
    topoEditorial(i + 1, `${ui('kickerFichas')} · ${f.sigla}`, tr(f.nome), tr(f.resumo), lado),
    acoes,
    h(
      'div',
      { class: 'ficha-principal' },
      revelar(h('div', { class: 'ficha-3d' }, peca.el)),
      revelar(h('article', { class: 'ficha-texto' }, kicker(1, ui('comoFunciona')), ...f.funcionamento.map((p) => h('p', {}, tr(p))))),
    ),
    f.formula
      ? revelar(
          h(
            'section',
            { class: 'ficha-formula' },
            h('span', { class: 'mono ficha-formula-rotulo' }, ui('formula')),
            h('p', { class: 'ficha-formula-expressao' }, ...formula(tr(f.formula.expressao))),
            h('p', { class: 'ficha-formula-legenda' }, ...formula(tr(f.formula.legenda))),
            calc ? ligar(ctx, { pagina: 'calculadoras', placa: null, lab: null, extra: calc.id }, 'botao destaque', icone('calculadora', 'icone mini'), `${ui('abrirCalculadora')}: ${tr(calc.titulo)}`) : null,
          ),
        )
      : null,
    h(
      'div',
      { class: 'ficha-colunas' },
      bloco(ui('valoresTipicos'), 'regua', h('dl', { class: 'ficha-valores' }, ...f.valores.flatMap((v) => [h('dt', {}, tr(v.rotulo)), h('dd', { class: 'mono' }, tr(v.valor))]))),
      bloco(ui('terminais'), 'pino', h('dl', { class: 'ficha-terminais' }, ...f.terminais.flatMap((t) => [h('dt', { class: 'mono' }, t.nome), h('dd', {}, tr(t.funcao))]))),
    ),
    h(
      'div',
      { class: 'ficha-colunas' },
      bloco(ui('cuidados'), 'aviso', h('ul', { class: 'ficha-cuidados' }, ...f.cuidados.map((c) => h('li', {}, tr(c))))),
      bloco(ui('comoTestar'), 'multimetro', h('p', { class: 'ficha-teste' }, tr(f.teste))),
    ),
    placas.length
      ? bloco(
          ui('ondeAparece'),
          'grade',
          h('div', { class: 'ficha-placas' }, ...placas.map((p) => ligar(ctx, { pagina: 'placa', placa: p.id, lab: null }, 'ficha-placa', miniatura(p), h('span', {}, p.nome)))),
        )
      : null,
    termos.length
      ? bloco(ui('termosRelacionados'), 'glossario', h('div', { class: 'chips' }, ...termos.map((x) => ligar(ctx, { pagina: 'glossario', placa: null, lab: null, extra: x.id }, 'chip', tr(x.termo)))))
      : null,
    h(
      'nav',
      { class: 'modulo-navegacao', 'aria-label': ui('fichasTitulo') },
      ligar(ctx, rotaFicha(anterior.id), 'modulo-nav esquerda', icone('esquerda', 'icone mini'), h('span', {}, h('small', { class: 'mono' }, ui('fichaAnterior')), h('strong', {}, tr(anterior.nome)))),
      ligar(ctx, rotaFicha(seguinte.id), 'modulo-nav direita', h('span', {}, h('small', { class: 'mono' }, ui('fichaSeguinte')), h('strong', {}, tr(seguinte.nome))), icone('direita', 'icone mini')),
    ),
  );
  return { el, destruir: peca.destruir };
};

export const montarPaginaComponentes = (ctx: Contexto, id: string | null): Pagina => {
  const f = fichaPorId(id);
  return f ? ficha(ctx, f) : { el: indice(ctx), destruir: () => undefined };
};
