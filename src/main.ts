import './css/fontes.css';
import './css/estilo.css';
import { aplicarAparencia, proximaPaleta } from './app/aparencia';
import type { Contexto, Pagina } from './app/contexto';
import { criarEstado, Loja, type Rota } from './app/estado';
import { vizinhas } from './app/navegador';
import { caminho, lerRota, mesmaRota } from './app/rotas';
import { labPorId, labsDaPlaca } from './dados/laboratorios';
import { pecaPorId } from './dados/pecas';
import { PLACA_INICIAL, placaPorId, PLACAS } from './dados/placas';
import { definirIdioma, ui } from './i18n/textos';
import { montarCabecalho } from './ui/cabecalho';
import { montarRodape } from './ui/rodape';
import { montarCatalogo } from './ui/catalogo';
import { montarAjuda, montarBusca } from './ui/dialogos';
import { h } from './ui/dom';
import { montarPaginaLab } from './ui/pagina-lab';
import { montarPaginaPlaca } from './ui/pagina-placa';
import { montarPaginaMontagem } from './ui/pagina-montagem';
import { montarPaginaBancada } from './ui/pagina-bancada';
import { montarPaginaQuiz } from './ui/pagina-quiz';
import { montarPaginaComparar } from './ui/pagina-comparar';
import { missaoPorId } from './dados/bancada3d';
import { alternarLofi } from './ui/lofi';
import { preferirNivel } from './ui/cena3d/qualidade';

const catalogo = {
  placa: (id: string) => placaPorId(id) !== undefined,
  lab: (placa: string, lab: string) => labPorId(lab)?.placa === placa,
  missao: (id: string) => missaoPorId(id) !== undefined,
  inicial: PLACA_INICIAL,
};

const loja = new Loja(
  criarEstado(lerRota(location.hash, catalogo), {
    peca: (id) => pecaPorId(id) !== undefined,
    lab: (id) => labPorId(id) !== undefined,
    passos: (id) => labPorId(id)?.passos.length ?? 0,
  }),
);

const navegar = (rota: Rota): void => {
  const destino = caminho(rota);
  if (location.hash !== destino) history.pushState(null, '', destino);
  loja.alterar({ rota });
};

const ctx: Contexto = { loja, navegar };

definirIdioma(loja.atual.idioma);
preferirNivel(loja.atual.qualidade);
loja.assinar((e, a) => {
  if (e.idioma !== a.idioma) definirIdioma(e.idioma);
  if (e.qualidade !== a.qualidade) preferirNivel(e.qualidade);
});

const aplicarTema = (): void => aplicarAparencia(loja.atual.tema, loja.atual.paleta);
aplicarTema();

const palco = h('main', { class: 'pagina', id: 'conteudo' });
const app = h('div', { class: 'app' }, montarCabecalho(ctx), palco, montarRodape(ctx), montarBusca(ctx), montarAjuda(ctx));
let atual: Pagina | null = null;

const titulo = (): string => {
  const { rota } = loja.atual;
  const placa = placaPorId(rota.placa);
  const lab = labPorId(rota.lab);
  if (rota.pagina === 'bancada') {
    const missao = missaoPorId(rota.extra);
    return missao ? `${missao.titulo[loja.atual.idioma]} · ${ui('bancadaVirtual')} · Rumo` : `${ui('bancadaVirtual')} · Rumo`;
  }
  if (rota.pagina === 'quiz') return `${ui('tituloQuiz')} · Rumo`;
  if (rota.pagina === 'comparar') return `${ui('tituloComparar')} · Rumo`;
  if (rota.pagina === 'montagem' && placa) return `${ui('kitMontagem')} · ${placa.nome} · Rumo`;
  if (lab && placa) return `${lab.titulo[loja.atual.idioma]} · ${placa.nome} · Rumo`;
  if (placa) return `${placa.nome} · Rumo`;
  return `${ui('catalogoTitulo', { n: PLACAS.length })} · Rumo`;
};

const desenhar = (rolar: boolean): void => {
  atual?.destruir();
  const { rota } = loja.atual;
  if (rota.pagina === 'lab' && rota.lab) atual = montarPaginaLab(ctx, rota.lab);
  else if (rota.pagina === 'placa' && rota.placa) atual = montarPaginaPlaca(ctx, rota.placa);
  else if (rota.pagina === 'montagem' && rota.placa) atual = montarPaginaMontagem(ctx, rota.placa);
  else if (rota.pagina === 'bancada') atual = montarPaginaBancada(ctx, rota.extra ?? null);
  else if (rota.pagina === 'quiz') atual = montarPaginaQuiz(ctx, rota.placa);
  else if (rota.pagina === 'comparar') atual = montarPaginaComparar(ctx, rota.placa, rota.extra ?? null);
  else atual = montarCatalogo(ctx);
  app.dataset.pagina = rota.pagina;
  palco.replaceChildren(atual.el);
  document.title = titulo();
  if (rolar) window.scrollTo({ top: 0 });
};

loja.assinar((e, a) => {
  if (e.idioma !== a.idioma || e.qualidade !== a.qualidade) {
    desenhar(false);
  } else if (!mesmaRota(e.rota, a.rota)) {
    desenhar(true);
  }
  if (e.tema !== a.tema || e.paleta !== a.paleta) aplicarTema();
});

window.addEventListener('popstate', () => loja.alterar({ rota: lerRota(location.hash, catalogo) }));
window.addEventListener('hashchange', () => {
  const rota = lerRota(location.hash, catalogo);
  if (!mesmaRota(rota, loja.atual.rota)) loja.alterar({ rota });
});

const vizinhoPlaca = (direcao: 1 | -1): void => {
  const { anterior, proxima } = vizinhas(PLACAS, loja.atual.rota.placa);
  const alvo = (direcao === 1 ? proxima : anterior) ?? PLACAS[0];
  if (alvo) navegar({ pagina: 'placa', placa: alvo.id, lab: null });
};

const vizinhoLab = (direcao: 1 | -1): void => {
  const { rota } = loja.atual;
  if (!rota.placa) return;
  const labs = labsDaPlaca(rota.placa);
  if (labs.length === 0) return;
  const i = labs.findIndex((l) => l.id === rota.lab);
  const alvo = i < 0 ? (direcao === 1 ? labs[0] : labs[labs.length - 1]) : labs[i + direcao];
  if (alvo) navegar({ pagina: 'lab', placa: rota.placa, lab: alvo.id });
};

document.addEventListener('keydown', (ev) => {
  const e = loja.atual;
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
    ev.preventDefault();
    loja.alterar({ busca: !e.busca, ajuda: false });
    return;
  }
  if (e.busca || e.ajuda) return;
  const alvo = ev.target as HTMLElement | null;
  if (alvo && (alvo.closest('input, select, textarea, .visor, .editor, .simulador, .palco3d') || alvo.isContentEditable)) return;
  if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
  const acoes: Record<string, () => void> = {
    '/': () => loja.alterar({ busca: true }),
    t: () => loja.alterar({ tema: e.tema === 'escuro' ? 'claro' : 'escuro' }),
    c: () => loja.alterar({ paleta: proximaPaleta(e.paleta) }),
    l: () => loja.alterar({ idioma: e.idioma === 'pt' ? 'en' : 'pt' }),
    p: () => navegar({ pagina: 'catalogo', placa: null, lab: null }),
    b: () => navegar({ pagina: 'bancada', placa: null, lab: null, extra: null }),
    q: () => navegar({ pagina: 'quiz', placa: null, lab: null }),
    m: () => {
      const placa = e.rota.placa ?? PLACA_INICIAL;
      navegar({ pagina: 'montagem', placa, lab: null });
    },
    o: () => void alternarLofi(),
    ',': () => vizinhoPlaca(-1),
    '.': () => vizinhoPlaca(1),
    '[': () => vizinhoLab(-1),
    ']': () => vizinhoLab(1),
    e: () => document.querySelector<HTMLButtonElement>('.janela[data-aba="3d"] .botao-explodir')?.click(),
    '?': () => loja.alterar({ ajuda: true }),
  };
  const acao = acoes[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key] ?? acoes[ev.key];
  if (!acao) return;
  ev.preventDefault();
  acao();
});

const fontesProntas = (): Promise<unknown> =>
  Promise.race([
    Promise.all(['500 16px "IBM Plex Mono"', '700 16px "Inter Variable"', '400 16px "Newsreader Variable"'].map((f) => document.fonts.load(f))).catch(() => undefined),
    new Promise((resolver) => window.setTimeout(resolver, 1500)),
  ]);

if (!location.hash) history.replaceState(null, '', caminho(loja.atual.rota));
void fontesProntas().then(() => {
  desenhar(false);
  document.getElementById('app')?.replaceWith(app);
});
