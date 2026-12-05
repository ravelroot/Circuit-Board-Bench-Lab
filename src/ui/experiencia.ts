import type { Contexto } from '../app/contexto';
import type { Rota } from '../app/estado';
import { caminho } from '../app/rotas';
import { ui, type ChaveTexto } from '../i18n/textos';
import { movimentoReduzido } from './cena3d/palco';
import { h, trocar } from './dom';
import { icone, type NomeIcone } from './icones';

const CHAVE_BOAS_VINDAS = 'rumo:boas-vindas';

const jaViu = (): boolean => {
  try {
    return localStorage.getItem(CHAVE_BOAS_VINDAS) === '1';
  } catch {
    return true;
  }
};

const marcarVisto = (): void => {
  try {
    localStorage.setItem(CHAVE_BOAS_VINDAS, '1');
  } catch {
    return;
  }
};

export const linkPular = (ctx: Contexto): HTMLElement => {
  const link = h('a', {
    class: 'pular',
    href: '#conteudo',
    onclick: (ev: Event) => {
      ev.preventDefault();
      const alvo = document.getElementById('conteudo');
      if (!alvo) return;
      alvo.setAttribute('tabindex', '-1');
      alvo.focus();
    },
  });
  const desenhar = (): void => {
    link.textContent = ui('pularConteudo');
  };
  desenhar();
  ctx.loja.assinar((e, a) => {
    if (e.idioma !== a.idioma) desenhar();
  });
  return link;
};

export const montarExtras = (ctx: Contexto): HTMLElement => {
  const barra = h('div', { class: 'progresso-leitura', 'aria-hidden': 'true' }, h('span', {}));
  const topo = h('button', { class: 'voltar-topo', type: 'button', hidden: true, onclick: () => window.scrollTo({ top: 0, behavior: movimentoReduzido() ? 'auto' : 'smooth' }) }, icone('cima'));
  const boasVindas = h('aside', { class: 'boas-vindas', hidden: true, role: 'dialog', 'aria-labelledby': 'boas-vindas-titulo' });
  let agendado = 0;

  const medir = (): void => {
    agendado = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const fracao = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    barra.style.setProperty('--fracao', fracao.toFixed(4));
    barra.classList.toggle('visivel', max > window.innerHeight * 0.6);
    topo.hidden = window.scrollY < window.innerHeight * 1.4;
  };
  const pedir = (): void => {
    if (!agendado) agendado = requestAnimationFrame(medir);
  };
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);

  const fechar = (): void => {
    marcarVisto();
    boasVindas.classList.remove('visivel');
    window.setTimeout(() => (boasVindas.hidden = true), 320);
  };

  const caminhoBoasVindas = (chave: ChaveTexto, nome: NomeIcone, rota: Rota): HTMLElement =>
    h(
      'a',
      {
        class: 'boas-vindas-caminho',
        href: caminho(rota),
        onclick: (ev: Event) => {
          ev.preventDefault();
          fechar();
          ctx.navegar(rota);
        },
      },
      h('span', { class: 'boas-vindas-icone' }, icone(nome, 'icone mini')),
      ui(chave),
      icone('direita', 'icone mini boas-vindas-seta'),
    );

  const desenharBoasVindas = (): void => {
    trocar(
      boasVindas,
      h('button', { class: 'botao-icone boas-vindas-fechar', type: 'button', 'aria-label': ui('dispensar'), onclick: fechar }, icone('fechar', 'icone mini')),
      h('p', { class: 'boas-vindas-titulo', id: 'boas-vindas-titulo' }, ui('boasVindasTitulo')),
      h('p', { class: 'boas-vindas-texto' }, ui('boasVindasTexto')),
      h(
        'nav',
        { class: 'boas-vindas-caminhos' },
        caminhoBoasVindas('caminhoEstudar', 'livro', { pagina: 'estudo', placa: null, lab: null, extra: null }),
        caminhoBoasVindas('caminhoExplorar', 'grade', { pagina: 'catalogo', placa: null, lab: null }),
        caminhoBoasVindas('caminhoBancada', 'fios', { pagina: 'bancada', placa: null, lab: null, extra: null }),
      ),
    );
  };

  if (!jaViu()) {
    desenharBoasVindas();
    window.setTimeout(() => {
      if (jaViu() || !['placa', 'catalogo'].includes(ctx.loja.atual.rota.pagina)) return;
      boasVindas.hidden = false;
      requestAnimationFrame(() => boasVindas.classList.add('visivel'));
    }, 1400);
  }

  ctx.loja.assinar((e, a) => {
    if (e.idioma !== a.idioma) {
      topo.setAttribute('aria-label', ui('voltarTopo'));
      if (!boasVindas.hidden) desenharBoasVindas();
    }
    if (e.rota !== a.rota) {
      if (!boasVindas.hidden && !['placa', 'catalogo'].includes(e.rota.pagina)) fechar();
      requestAnimationFrame(pedir);
    }
  });
  topo.setAttribute('aria-label', ui('voltarTopo'));
  pedir();
  return h('div', { class: 'extras' }, barra, topo, boasVindas);
};
