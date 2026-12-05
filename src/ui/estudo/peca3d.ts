import { placaDeEstudo } from '../../dados/estudo/placas';
import type { FichaComponente } from '../../dados/tipos';
import { tr, ui } from '../../i18n/textos';
import { tapete } from '../cena3d/objetos';
import { easeOut, montarPalco, movimentoReduzido } from '../cena3d/palco';
import { h } from '../dom';
import { construirCena } from '../kicad/cena';

export interface Peca3d {
  readonly el: HTMLElement;
  readonly destruir: () => void;
}

export const montarPeca3d = (ficha: FichaComponente): Peca3d => {
  const nome = tr(ficha.nome);
  const palco = montarPalco({
    classe: 'peca3d-palco',
    rotulo: `${nome} · 3D`,
    pose: { inclinacao: 54, giro: -32, distancia: 90 },
    distancias: [16, 220],
    extensao: 90,
  });
  if (!palco) return { el: h('div', { class: 'peca3d sem-3d' }, h('p', {}, ui('semWebgl3d'))), destruir: () => undefined };

  palco.cena.add(tapete({ largura: 260, altura: 200, cor: '#66768a', linha: '#7a8a9d', forte: '#93a2b3' }, palco.renderer));
  const cena = construirCena(placaDeEstudo(ficha), palco.renderer, 2048, true);
  const grupo = cena.grupo;
  cena.cena.remove(grupo);
  grupo.position.z = cena.projeto.espessura + 0.2;
  palco.cena.add(grupo);

  const tamanho = Math.max(cena.projeto.largura, cena.projeto.altura);
  const alturaMax = Math.max(2, ...cena.projeto.footprints.map((f) => f.comp.z));
  const distancia = Math.max(34, tamanho * 1.65 + alturaMax * 1.6);
  const parado = movimentoReduzido();
  const inicio = performance.now();
  palco.pose.distancia = parado ? distancia : distancia * 1.6;
  palco.pose.alvo.set(0, 0, alturaMax * 0.25);
  palco.pedir();

  let ativo = inicio;
  let retomar = 0;
  palco.animar((dt, agora) => {
    if (parado) return false;
    const entrada = Math.min(1, (agora - inicio) / 1100);
    if (entrada < 1) {
      palco.pose.distancia = distancia * (1.6 - 0.6 * easeOut(entrada));
      palco.pose.giro += dt * 0.02 * (1 - entrada);
      return true;
    }
    if (!palco.ocioso(1600)) {
      ativo = agora;
      window.clearTimeout(retomar);
      retomar = window.setTimeout(() => palco.pedir(), 1700);
      return false;
    }
    if (agora - ativo > 40000) return false;
    palco.pose.giro += dt * 0.012;
    return true;
  });

  const el = h('figure', { class: 'peca3d' }, palco.el, h('figcaption', { class: 'peca3d-legenda mono' }, ui('pecaEm3d')));
  return {
    el,
    destruir: () => {
      window.clearTimeout(retomar);
      cena.descartar();
      palco.destruir();
    },
  };
};
