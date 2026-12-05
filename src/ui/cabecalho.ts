import { PALETA_PADRAO, PALETAS, type Paleta, type Tema } from '../app/aparencia';
import type { Contexto } from '../app/contexto';
import type { Idioma } from '../dados/tipos';
import type { Qualidade, Rota } from '../app/estado';
import { caminho, mesmaRota } from '../app/rotas';
import { labsDaPlaca } from '../dados/laboratorios';
import { PLACA_INICIAL } from '../dados/placas';
import { ui, type ChaveTexto } from '../i18n/textos';
import { MARCA } from '../marca';
import { h, trocar } from './dom';
import { icone, logotipo } from './icones';
import { alternarLofi, aoMudarLofi, lofiTocando } from './lofi';

const INICIO: Rota = { pagina: 'placa', placa: PLACA_INICIAL, lab: null };

type ChaveNav = 'navPlacas' | 'navBancada' | 'navLicao' | 'navEstudo' | 'navQuiz' | 'navComparar';

interface Destino {
  readonly chave: ChaveNav;
  readonly rota: () => Rota;
  readonly paginas: readonly Rota['pagina'][];
}

const segmentado = <T extends string>(grupo: string, rotulo: string, opcoes: readonly (readonly [T, string])[], atual: T, escolher: (v: T) => void): HTMLElement =>
  h(
    'div',
    { class: 'segmentado', role: 'radiogroup', 'aria-label': rotulo, 'data-grupo': grupo },
    ...opcoes.map(([valor, texto]) =>
      h('button', { class: 'segmentado-opcao', type: 'button', role: 'radio', 'aria-checked': String(valor === atual), onclick: () => escolher(valor) }, texto),
    ),
  );

const amostras = (cores: readonly string[]): HTMLElement => {
  const caixa = h('span', { class: 'amostras', 'aria-hidden': 'true' });
  for (const cor of cores) {
    const quadro = h('i', {});
    quadro.style.background = cor;
    caixa.append(quadro);
  }
  return caixa;
};

export const montarCabecalho = (ctx: Contexto): HTMLElement => {
  const { loja } = ctx;

  const irParaInicio = (ev: Event): void => {
    ev.preventDefault();
    fecharAjustes();
    loja.alterar({ busca: false, ajuda: false });
    if (mesmaRota(loja.atual.rota, INICIO)) window.scrollTo({ top: 0, behavior: 'smooth' });
    else ctx.navegar(INICIO);
  };

  const licao = (): Rota => {
    const lab = labsDaPlaca(loja.atual.rota.placa ?? '')[0] ?? labsDaPlaca(PLACA_INICIAL)[0];
    return lab ? { pagina: 'lab', placa: lab.placa, lab: lab.id } : { pagina: 'catalogo', placa: null, lab: null };
  };

  const destinos: readonly Destino[] = [
    { chave: 'navPlacas', rota: () => ({ pagina: 'catalogo', placa: null, lab: null }), paginas: ['catalogo', 'placa', 'montagem'] },
    { chave: 'navBancada', rota: () => ({ pagina: 'bancada', placa: null, lab: null, extra: null }), paginas: ['bancada'] },
    { chave: 'navLicao', rota: licao, paginas: ['lab'] },
    { chave: 'navEstudo', rota: () => ({ pagina: 'estudo', placa: null, lab: null, extra: null }), paginas: ['estudo', 'componentes', 'glossario', 'calculadoras'] },
    { chave: 'navQuiz', rota: () => ({ pagina: 'quiz', placa: null, lab: null }), paginas: ['quiz'] },
    { chave: 'navComparar', rota: () => ({ pagina: 'comparar', placa: loja.atual.rota.placa, lab: null, extra: null }), paginas: ['comparar'] },
  ];

  const links = destinos.map((d) => {
    const a = h('a', {
      class: 'nav-link',
      href: caminho(d.rota()),
      onclick: (ev: Event) => {
        ev.preventDefault();
        fecharAjustes();
        loja.alterar({ busca: false, ajuda: false });
        ctx.navegar(d.rota());
      },
    });
    return { a, d };
  });
  const navegacao = h('nav', { class: 'nav-principal' }, ...links.map((l) => l.a));

  const marca = h('a', { class: 'marca', href: caminho(INICIO), onclick: irParaInicio }, h('span', { class: 'marca-quadro' }, logotipo()), h('strong', { class: 'marca-nome' }, MARCA.nome));

  const lofi = h(
    'button',
    { class: 'lofi', type: 'button', 'aria-pressed': 'false', onclick: () => alternarLofi() },
    h('span', { class: 'lofi-texto' }),
    h('span', { class: 'lofi-ondas', 'aria-hidden': 'true' }, h('i', {}), h('i', {}), h('i', {})),
  );

  const busca = h('button', { class: 'botao-icone busca-gatilho', type: 'button', onclick: () => loja.alterar({ busca: true, ajuda: false }) }, icone('busca'));

  const painel = h('div', { class: 'ajustes-painel', role: 'dialog', hidden: true });
  const ajustes = h('button', { class: 'botao-icone ajustes', type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', onclick: () => alternarAjustes() }, icone('ajustes'));
  const caixaAjustes = h('div', { class: 'ajustes' }, ajustes, painel);

  const desenharPainel = (): void => {
    const e = loja.atual;
    const focado = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('.ajustes-painel [data-grupo]')?.dataset.grupo;
    const opcoesTema: readonly (readonly [Tema, string])[] = [['claro', ui('claro')], ['escuro', ui('escuro')]];
    const opcoesIdioma: readonly (readonly [Idioma, string])[] = [['pt', 'Português'], ['en', 'English']];
    const opcoesQualidade: readonly (readonly [Qualidade, string])[] = [['auto', ui('qualidadeAuto')], ['alta', ui('qualidadeAlta')], ['media', ui('qualidadeMedia')], ['leve', ui('qualidadeLeve')]];
    painel.setAttribute('aria-label', ui('ajustes'));
    trocar(
      painel,
      h('p', { class: 'ajustes-rotulo mono' }, ui('temaCurto')),
      segmentado('tema', ui('temaCurto'), opcoesTema, e.tema, (tema) => loja.alterar({ tema })),
      h('p', { class: 'ajustes-rotulo mono' }, ui('paleta')),
      h(
        'div',
        { class: 'ajustes-paletas', role: 'radiogroup', 'aria-label': ui('paleta'), 'data-grupo': 'paleta' },
        ...PALETAS.map((p) =>
          h(
            'button',
            {
              class: 'ajustes-paleta',
              type: 'button',
              role: 'radio',
              'aria-checked': String(e.paleta === p.id),
              'aria-label': ui(p.id === PALETA_PADRAO ? 'paletaPadrao' : 'paletaNome', { nome: p.nome }),
              onclick: () => loja.alterar({ paleta: p.id as Paleta }),
            },
            amostras(p.cores),
            h('span', {}, p.nome),
          ),
        ),
      ),
      h('p', { class: 'ajustes-rotulo mono' }, ui('idioma')),
      segmentado('idioma', ui('idioma'), opcoesIdioma, e.idioma, (idioma) => loja.alterar({ idioma })),
      h('p', { class: 'ajustes-rotulo mono' }, ui('qualidade3d')),
      segmentado('qualidade', ui('qualidade3d'), opcoesQualidade, e.qualidade, (qualidade) => loja.alterar({ qualidade })),
      h('p', { class: 'ajustes-nota' }, ui(e.qualidade === 'auto' ? 'qualidadeNotaAuto' : 'qualidadeNota')),
      h(
        'div',
        { class: 'ajustes-links' },
        h('button', { class: 'ajustes-link', type: 'button', onclick: () => { fecharAjustes(); loja.alterar({ ajuda: true, busca: false }); } }, icone('teclado', 'icone mini'), h('span', {}, ui('atalhos')), h('kbd', {}, '?')),
        h('a', { class: 'ajustes-link', href: MARCA.repositorio, target: '_blank', rel: 'noopener noreferrer' }, icone('github', 'icone mini'), h('span', {}, ui('codigoFonte')), h('small', { class: 'mono' }, MARCA.autor)),
      ),
    );
    if (focado) painel.querySelector<HTMLElement>(`[data-grupo="${focado}"] [aria-checked="true"]`)?.focus();
  };

  const foraDoPainel = (ev: PointerEvent): void => {
    const alvo = ev.target as Node | null;
    if (alvo && caixaAjustes.contains(alvo)) return;
    fecharAjustes();
  };

  const teclaNoPainel = (ev: KeyboardEvent): void => {
    if (ev.key !== 'Escape' || painel.hidden) return;
    ev.preventDefault();
    ev.stopPropagation();
    fecharAjustes();
    ajustes.focus();
  };

  function abrirAjustes(): void {
    desenharPainel();
    painel.hidden = false;
    ajustes.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', foraDoPainel, true);
    document.addEventListener('keydown', teclaNoPainel, true);
    painel.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
  }

  function fecharAjustes(): void {
    if (painel.hidden) return;
    painel.hidden = true;
    ajustes.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', foraDoPainel, true);
    document.removeEventListener('keydown', teclaNoPainel, true);
  }

  function alternarAjustes(): void {
    if (painel.hidden) abrirAjustes();
    else fecharAjustes();
  }

  const cabecalho = h('header', { class: 'cabecalho' }, marca, navegacao, h('div', { class: 'cabecalho-acoes' }, lofi, busca, caixaAjustes));

  const rotular = (el: HTMLElement, chave: ChaveTexto): void => {
    el.title = ui(chave);
    el.setAttribute('aria-label', ui(chave));
  };

  const atualizar = (): void => {
    const e = loja.atual;
    marca.title = ui('paginaInicial');
    marca.setAttribute('aria-label', `${MARCA.nome} · ${ui('paginaInicial')}`);
    navegacao.setAttribute('aria-label', ui('navegacao'));
    for (const { a, d } of links) {
      a.textContent = ui(d.chave);
      a.href = caminho(d.rota());
      a.setAttribute('aria-current', d.paginas.includes(e.rota.pagina) ? 'page' : 'false');
    }
    rotular(busca, 'buscar');
    busca.title = `${ui('buscar')} · Ctrl K`;
    rotular(ajustes, 'ajustes');
    const tocando = lofiTocando();
    lofi.setAttribute('aria-pressed', String(tocando));
    rotular(lofi, tocando ? 'lofiParar' : 'lofiTocar');
    const textoLofi = lofi.querySelector('.lofi-texto');
    if (textoLofi) textoLofi.textContent = ui('lofi');
    if (!painel.hidden) desenharPainel();
  };

  const aoRolar = (): void => {
    cabecalho.dataset.rolado = String(window.scrollY > 8);
  };
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  aoMudarLofi(() => atualizar());
  atualizar();
  loja.assinar((e, a) => {
    if (e.rota !== a.rota) fecharAjustes();
    if (e.idioma !== a.idioma || e.tema !== a.tema || e.paleta !== a.paleta || e.qualidade !== a.qualidade || e.rota !== a.rota) atualizar();
  });
  return cabecalho;
};
