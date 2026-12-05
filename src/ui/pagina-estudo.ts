import type { Contexto, Pagina } from '../app/contexto';
import type { Rota } from '../app/estado';
import { alternarEtapa, etapaFeita, progressoDoModulo, progressoGeral, proximaEtapa, rotaDaEtapa } from '../app/estudo';
import { caminho } from '../app/rotas';
import { CALCULADORAS } from '../dados/estudo/calculadoras';
import { FICHAS } from '../dados/estudo/componentes';
import { GLOSSARIO } from '../dados/estudo/glossario';
import { moduloPorId, TRILHA } from '../dados/estudo/trilha';
import { labPorId } from '../dados/laboratorios';
import type { Etapa, ModuloTrilha, TipoEtapa } from '../dados/tipos';
import { tr, ui, type ChaveTexto } from '../i18n/textos';
import { vigiar } from '../app/contexto';
import { avisar } from './aviso';
import { estilo, h, s, trocar } from './dom';
import { kicker, revelar, topoEditorial } from './editorial';
import { icone, type NomeIcone } from './icones';

export const TIPO_ETAPA: Record<TipoEtapa, readonly [ChaveTexto, NomeIcone]> = {
  ficha: ['tipoEtapaFicha', 'chip'],
  lab: ['tipoEtapaLab', 'terminal'],
  placa: ['tipoEtapaPlaca', 'grade'],
  calculadora: ['tipoEtapaCalculadora', 'calculadora'],
  missao: ['tipoEtapaMissao', 'bandeira'],
  glossario: ['tipoEtapaGlossario', 'glossario'],
  quiz: ['tipoEtapaQuiz', 'alvo'],
  montagem: ['tipoEtapaMontagem', 'ferro'],
};

const placaDoLab = (lab: string): string | undefined => labPorId(lab)?.placa;

export const rotaEtapa = (etapa: Etapa): Rota => rotaDaEtapa(etapa, placaDoLab);

export const anel = (fracao: number, texto: string, classe = ''): SVGSVGElement => {
  const raio = 26;
  const volta = 2 * Math.PI * raio;
  const svg = s(
    'svg',
    { class: `anel${fracao <= 0 ? ' zero' : ''} ${classe}`.trim(), viewBox: '0 0 64 64', 'aria-hidden': 'true' },
    s('circle', { cx: 32, cy: 32, r: raio, class: 'anel-fundo' }),
    s('circle', { cx: 32, cy: 32, r: raio, class: 'anel-cheio', 'stroke-dasharray': `${(volta * Math.min(1, Math.max(0, fracao))).toFixed(2)} ${volta.toFixed(2)}`, transform: 'rotate(-90 32 32)' }),
    s('text', { x: 32, y: 36.5, 'text-anchor': 'middle', class: 'anel-texto' }, texto),
  );
  return svg;
};

const ligar = (ctx: Contexto, rota: Rota, classe: string, ...filhos: (Node | string | null)[]): HTMLAnchorElement =>
  h(
    'a',
    {
      class: classe,
      href: caminho(rota),
      onclick: (ev: Event) => {
        ev.preventDefault();
        ctx.navegar(rota);
      },
    },
    ...filhos,
  );

const cartaoProgresso = (ctx: Contexto): HTMLElement => {
  const caixa = h('aside', { class: 'estudo-progresso' });
  const desenhar = (): void => {
    const e = ctx.loja.atual;
    const geral = progressoGeral(TRILHA, e);
    const proxima = proximaEtapa(TRILHA, e);
    trocar(
      caixa,
      h('div', { class: 'estudo-progresso-topo' }, anel(geral.fracao, `${Math.round(geral.fracao * 100)}%`), h('div', {}, h('strong', {}, ui('etapasFeitas', { feitas: geral.feitas, total: geral.total })), h('span', { class: 'mono' }, geral.minutos ? ui('minutosRestantes', { n: geral.minutos }) : ui('trilhaCompleta')))),
      proxima
        ? ligar(
            ctx,
            rotaEtapa(proxima.etapa),
            'estudo-continuar',
            h('span', { class: 'estudo-continuar-rotulo mono' }, geral.feitas ? ui('continuarDeOnde') : ui('comecarTrilha')),
            h('strong', {}, tr(proxima.etapa.titulo)),
            h('span', { class: 'estudo-continuar-modulo' }, `${ui('moduloN', { n: proxima.modulo.numero })} · ${tr(proxima.modulo.titulo)}`),
            icone('direita', 'icone mini'),
          )
        : h('p', { class: 'estudo-completo' }, icone('check', 'icone mini'), ui('trilhaCompleta')),
    );
  };
  desenhar();
  vigiar(ctx.loja, caixa, (e, a) => {
    if (e.estudo !== a.estudo || e.feitos !== a.feitos || e.idioma !== a.idioma) desenhar();
  });
  return caixa;
};

const cartaoModulo = (ctx: Contexto, m: ModuloTrilha): HTMLElement => {
  const p = progressoDoModulo(m, ctx.loja.atual);
  const minutos = m.etapas.reduce((soma, e) => soma + e.minutos, 0);
  const tipos = [...new Set(m.etapas.map((e) => e.tipo))];
  const a = ligar(
    ctx,
    { pagina: 'estudo', placa: null, lab: null, extra: m.id },
    `modulo-cartao${p.feitas === p.total ? ' completo' : ''}`,
    h('span', { class: 'modulo-numero mono' }, String(m.numero).padStart(2, '0')),
    h('span', { class: 'modulo-texto' }, h('strong', {}, tr(m.titulo)), h('span', {}, tr(m.resumo))),
    h('span', { class: 'modulo-tipos', 'aria-hidden': 'true' }, ...tipos.map((t) => icone(TIPO_ETAPA[t][1], 'icone mini'))),
    h('span', { class: 'modulo-meta mono' }, ui('etapasFeitas', { feitas: p.feitas, total: p.total }), h('i', { 'aria-hidden': 'true' }, '·'), ui('minutos', { n: minutos })),
    estilo(h('span', { class: 'modulo-barra', 'aria-hidden': 'true' }, h('span', {})), { '--fracao': p.fracao.toFixed(3) }),
  );
  return a;
};

const ferramenta = (ctx: Contexto, rota: Rota, nome: NomeIcone, titulo: string, texto: string, n: number): HTMLElement =>
  ligar(ctx, rota, 'ferramenta', h('span', { class: 'ferramenta-icone' }, icone(nome)), h('span', { class: 'ferramenta-n mono' }, String(n)), h('strong', {}, titulo), h('span', {}, texto), icone('direita', 'icone mini ferramenta-seta'));

const visaoGeral = (ctx: Contexto): HTMLElement => {
  const modulos = h('div', { class: 'modulos' }, ...TRILHA.map((m) => cartaoModulo(ctx, m)));
  vigiar(ctx.loja, modulos, (e, a) => {
    if (e.estudo !== a.estudo || e.feitos !== a.feitos) trocar(modulos, ...TRILHA.map((m) => cartaoModulo(ctx, m)));
  });
  return h(
    'div',
    { class: 'pagina-estudo' },
    topoEditorial(1, ui('kickerEstudo'), ui('tituloEstudo'), ui('resumoEstudo', { n: TRILHA.length }), cartaoProgresso(ctx)),
    revelar(h('section', { class: 'estudo-secao' }, kicker(2, ui('trilha')), modulos)),
    revelar(
      h(
        'section',
        { class: 'estudo-secao' },
        kicker(3, ui('ferramentas')),
        h(
          'div',
          { class: 'ferramentas' },
          ferramenta(ctx, { pagina: 'componentes', placa: null, lab: null, extra: null }, 'chip', ui('fichasTitulo'), ui('fichasResumo', { n: FICHAS.length }), FICHAS.length),
          ferramenta(ctx, { pagina: 'calculadoras', placa: null, lab: null, extra: null }, 'calculadora', ui('calculadorasTitulo'), ui('calculadorasResumo', { n: CALCULADORAS.length }), CALCULADORAS.length),
          ferramenta(ctx, { pagina: 'glossario', placa: null, lab: null, extra: null }, 'glossario', ui('glossarioTitulo'), ui('glossarioResumo', { n: GLOSSARIO.length }), GLOSSARIO.length),
        ),
      ),
    ),
  );
};

const linhaEtapa = (ctx: Contexto, etapa: Etapa, modulo: ModuloTrilha): HTMLElement => {
  const e = ctx.loja.atual;
  const feita = etapaFeita(etapa, e);
  const automatica = etapa.tipo === 'lab';
  const [chave, nomeIcone] = TIPO_ETAPA[etapa.tipo];
  const marcar = h(
    'button',
    {
      class: 'etapa-marca',
      type: 'button',
      'aria-pressed': String(feita),
      'aria-label': `${feita ? ui('desmarcarFeito') : ui('marcarFeito')}: ${tr(etapa.titulo)}`,
      title: automatica ? ui('labAutomatico') : feita ? ui('desmarcarFeito') : ui('marcarFeito'),
      disabled: automatica && e.feitos.includes(etapa.alvo),
      onclick: () => {
        const antes = progressoDoModulo(modulo, ctx.loja.atual);
        if (automatica) ctx.loja.alterar({ feitos: [...ctx.loja.atual.feitos, etapa.alvo] });
        else ctx.loja.alterar({ estudo: alternarEtapa(ctx.loja.atual.estudo, etapa.id) });
        const depois = progressoDoModulo(modulo, ctx.loja.atual);
        if (depois.feitas > antes.feitas) avisar(depois.feitas === depois.total ? ui('moduloConcluido', { nome: tr(modulo.titulo) }) : `${ui('etapaConcluida')} · ${tr(etapa.titulo)}`);
      },
    },
    icone('check', 'icone mini'),
  );
  return h(
    'li',
    { class: `etapa${feita ? ' feita' : ''}`, 'data-etapa': etapa.id },
    marcar,
    h('span', { class: `etapa-tipo tipo-${etapa.tipo}` }, icone(nomeIcone, 'icone mini'), ui(chave)),
    ligar(ctx, rotaEtapa(etapa), 'etapa-link', h('strong', {}, tr(etapa.titulo)), h('span', { class: 'etapa-min mono' }, ui('minutos', { n: etapa.minutos }))),
    icone('direita', 'icone mini etapa-seta'),
  );
};

const paginaModulo = (ctx: Contexto, modulo: ModuloTrilha): HTMLElement => {
  const i = TRILHA.indexOf(modulo);
  const anterior = TRILHA[i - 1];
  const seguinte = TRILHA[i + 1];
  const lista = h('ol', { class: 'etapas' });
  const lado = h('aside', { class: 'estudo-progresso modulo-lado' });
  const desenhar = (): void => {
    const p = progressoDoModulo(modulo, ctx.loja.atual);
    trocar(lista, ...modulo.etapas.map((et) => linhaEtapa(ctx, et, modulo)));
    trocar(lado, h('div', { class: 'estudo-progresso-topo' }, anel(p.fracao, `${p.feitas}/${p.total}`), h('div', {}, h('strong', {}, ui('etapasFeitas', { feitas: p.feitas, total: p.total })), h('span', { class: 'mono' }, ui('minutos', { n: modulo.etapas.reduce((soma, e) => soma + e.minutos, 0) })))));
  };
  desenhar();
  vigiar(ctx.loja, lista, (e, a) => {
    if (e.estudo !== a.estudo || e.feitos !== a.feitos) desenhar();
  });
  const navModulo = (m: ModuloTrilha | undefined, chave: ChaveTexto, direcao: 'esquerda' | 'direita'): HTMLElement | null =>
    m ? ligar(ctx, { pagina: 'estudo', placa: null, lab: null, extra: m.id }, `modulo-nav ${direcao}`, direcao === 'esquerda' ? icone('esquerda', 'icone mini') : null, h('span', {}, h('small', { class: 'mono' }, ui(chave)), h('strong', {}, tr(m.titulo))), direcao === 'direita' ? icone('direita', 'icone mini') : null) : h('span', {});
  return h(
    'div',
    { class: 'pagina-estudo pagina-modulo' },
    ligar(ctx, { pagina: 'estudo', placa: null, lab: null, extra: null }, 'voltar mono', icone('esquerda', 'icone mini'), ui('voltarTrilha')),
    topoEditorial(modulo.numero, ui('moduloN', { n: modulo.numero }), tr(modulo.titulo), tr(modulo.resumo), lado),
    h(
      'div',
      { class: 'modulo-grade' },
      revelar(
        h(
          'article',
          { class: 'modulo-aula' },
          h('h2', {}, ui('aula')),
          ...modulo.aula.map((p) => h('p', {}, tr(p))),
          h('div', { class: 'modulo-conceitos' }, h('h3', { class: 'mono' }, ui('conceitosChave')), h('ul', {}, ...modulo.conceitos.map((c) => h('li', {}, tr(c))))),
        ),
      ),
      revelar(h('section', { class: 'modulo-etapas' }, h('h2', {}, ui('etapasDoModulo')), lista)),
    ),
    h('nav', { class: 'modulo-navegacao', 'aria-label': ui('trilha') }, navModulo(anterior, 'moduloAnterior', 'esquerda'), navModulo(seguinte, 'moduloSeguinte', 'direita')),
  );
};

export const montarPaginaEstudo = (ctx: Contexto, id: string | null): Pagina => {
  const modulo = moduloPorId(id);
  return { el: modulo ? paginaModulo(ctx, modulo) : visaoGeral(ctx), destruir: () => undefined };
};
