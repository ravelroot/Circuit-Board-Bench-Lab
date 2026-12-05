import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ModuloBancada } from '../../dados/bancada3d';
import { h } from '../dom';
import { guardarImagem, lerImagem } from './cache-imagens';
import { capturarImagem, densidadeDaTela, quandoOcioso } from './captura';
import { ajustarCor, renderizacaoLeve } from './qualidade';
import { construirModulo } from './modulos';

const LARGURA = 240;
const ALTURA = 180;
const prontas = new Map<string, string>();
const fila: { modulo: ModuloBancada; img: HTMLImageElement }[] = [];
let estudio: { renderer: THREE.WebGLRenderer; ambiente: THREE.Texture } | null | undefined;
let trabalhando = false;

const obterEstudio = (): typeof estudio => {
  if (estudio !== undefined) return estudio;
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: !renderizacaoLeve(), alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(densidadeDaTela(2));
    renderer.setSize(LARGURA, ALTURA, false);
    ajustarCor(renderer, 1.3);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    estudio = { renderer, ambiente };
  } catch {
    estudio = null;
  }
  return estudio;
};

const renderizar = (modulo: ModuloBancada): Promise<string | null> => {
  const e = obterEstudio();
  if (!e) return Promise.resolve(null);
  const cena = new THREE.Scene();
  cena.environment = e.ambiente;
  cena.add(new THREE.HemisphereLight('#ffffff', '#5b606b', 1.1));
  const sol = new THREE.DirectionalLight('#fff4e6', 2.2);
  sol.position.set(-40, -30, 90);
  cena.add(sol);
  const m3 = construirModulo(modulo, e.renderer);
  const caixa = new THREE.Box3().setFromObject(m3.grupo);
  const centro = caixa.getCenter(new THREE.Vector3());
  const tamanho = caixa.getSize(new THREE.Vector3()).length();
  m3.grupo.position.sub(centro);
  m3.grupo.rotation.z = -0.5;
  cena.add(m3.grupo);
  const camera = new THREE.PerspectiveCamera(26, LARGURA / ALTURA, 1, tamanho * 20);
  camera.up.set(0, 0, 1);
  camera.position.set(tamanho * 0.25, -tamanho * 1.55, tamanho * 1.35);
  camera.lookAt(0, 0, 0);
  e.renderer.render(cena, camera);
  const captura = capturarImagem(e.renderer.domElement);
  cena.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      for (const mat of Array.isArray(o.material) ? o.material : [o.material]) {
        for (const v of Object.values(mat)) if (v instanceof THREE.Texture && v !== e.ambiente) v.dispose();
        mat.dispose();
      }
    }
  });
  return captura;
};

const gerar = async ({ modulo, img }: { modulo: ModuloBancada; img: HTMLImageElement }): Promise<void> => {
  const chave = `modulo:${modulo.tipo}`;
  let url = prontas.get(modulo.tipo) ?? (await lerImagem(chave));
  if (!url && img.isConnected) {
    url = await renderizar(modulo);
    if (url) void guardarImagem(chave, url);
  }
  if (!url) return;
  prontas.set(modulo.tipo, url);
  img.src = url;
  img.classList.add('pronta');
};

const processar = (): void => {
  if (trabalhando) return;
  const item = fila.shift();
  if (!item) return;
  trabalhando = true;
  quandoOcioso(() => {
    void gerar(item).finally(() => {
      trabalhando = false;
      processar();
    });
  }, 400);
};

export const miniaturaModulo = (modulo: ModuloBancada, reserva: Node): HTMLElement => {
  const img = h('img', { class: 'miniatura-modulo', alt: '', width: LARGURA, height: ALTURA, decoding: 'async' });
  const pronta = prontas.get(modulo.tipo);
  if (pronta) {
    img.src = pronta;
    img.classList.add('pronta');
    return img;
  }
  fila.push({ modulo, img });
  window.setTimeout(processar, 60);
  return h('span', { class: 'miniatura-modulo-caixa' }, img, h('span', { class: 'miniatura-modulo-reserva' }, reserva));
};
