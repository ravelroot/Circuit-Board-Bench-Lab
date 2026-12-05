import * as THREE from 'three';

const RENDERIZADOR_SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

export type NivelGrafico = 'leve' | 'media' | 'alta';

interface Perfil {
  readonly nivel: NivelGrafico;
  readonly texturaMax: number;
}

let perfil: Perfil | null = null;
let preferido: NivelGrafico | null = null;

export const preferirNivel = (nivel: NivelGrafico | 'auto'): void => {
  preferido = nivel === 'auto' ? null : nivel;
};

const nomeDoRenderizador = (g: WebGLRenderingContext | WebGL2RenderingContext): string => {
  const info = g.getExtension('WEBGL_debug_renderer_info');
  return String(g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER) ?? '');
};

const aparelhoModesto = (): boolean => {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memoria = nav.deviceMemory ?? 8;
  const nucleos = nav.hardwareConcurrency || 8;
  const toque = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const telaPequena = Math.max(window.screen?.width ?? 0, window.screen?.height ?? 0) < 1100;
  return memoria <= 4 || nucleos <= 4 || (toque && telaPequena);
};

const medirPerfil = (): Perfil => {
  try {
    const c = document.createElement('canvas');
    const g = c.getContext('webgl2') ?? c.getContext('webgl');
    if (!g) return { nivel: 'leve', texturaMax: 2048 };
    const software = RENDERIZADOR_SOFTWARE.test(nomeDoRenderizador(g));
    const texturaMax = Number(g.getParameter(g.MAX_TEXTURE_SIZE)) || 4096;
    g.getExtension('WEBGL_lose_context')?.loseContext();
    if (software) return { nivel: 'leve', texturaMax };
    return { nivel: aparelhoModesto() ? 'media' : 'alta', texturaMax };
  } catch {
    return { nivel: 'media', texturaMax: 4096 };
  }
};

const obterPerfil = (): Perfil => (perfil ??= medirPerfil());

export const nivelGrafico = (): NivelGrafico => preferido ?? obterPerfil().nivel;

export const renderizacaoLeve = (): boolean => nivelGrafico() === 'leve';

export const resolucaoDeTextura = (maximo: number): number => {
  const { texturaMax } = obterPerfil();
  const nivel = nivelGrafico();
  const teto = nivel === 'alta' ? texturaMax : nivel === 'media' ? 2048 : 1024;
  return Math.min(nivel === 'leve' ? Math.round(maximo / 2) : maximo, teto);
};

export const tamanhoDaSombra = (): number => {
  const nivel = nivelGrafico();
  return nivel === 'alta' ? 4096 : nivel === 'media' ? 2048 : 0;
};

const densidadeDaTela = (): number => Math.max(1, window.devicePixelRatio || 1);

export const densidadeMaxima = (): number => {
  const nivel = nivelGrafico();
  if (nivel === 'leve') return 1;
  if (nivel === 'media') return Math.min(1.5, densidadeDaTela());
  return Math.min(2, Math.max(1.5, densidadeDaTela()));
};

const densidadeMinima = (): number => (nivelGrafico() === 'alta' ? 1 : 0.75);

export interface ResolucaoAdaptativa {
  readonly atual: () => number;
  readonly medir: (msDoQuadro: number) => void;
  readonly repouso: () => boolean;
}

const LENTO_MS = 26;
const FOLGA_MS = 15;

export const resolucaoAdaptativa = (aplicar: (densidade: number) => void): ResolucaoAdaptativa => {
  const maxima = densidadeMaxima();
  const minima = Math.min(maxima, densidadeMinima());
  let atual = maxima;
  let media = 16;
  let amostras = 0;
  const trocar = (nova: number): void => {
    const limitada = Math.round(Math.min(maxima, Math.max(minima, nova)) * 100) / 100;
    if (limitada === atual) return;
    atual = limitada;
    amostras = 0;
    aplicar(atual);
  };
  aplicar(atual);
  return {
    atual: () => atual,
    medir: (ms) => {
      if (ms <= 0 || ms > 250) return;
      media = media * 0.8 + ms * 0.2;
      amostras += 1;
      if (amostras < 8) return;
      if (media > LENTO_MS && atual > minima) trocar(atual * 0.8);
      else if (media < FOLGA_MS && atual < maxima) trocar(atual * 1.1);
    },
    repouso: () => {
      media = 16;
      amostras = 0;
      if (atual >= maxima) return false;
      trocar(maxima);
      return true;
    },
  };
};

export const ajustarCor = (renderer: THREE.WebGLRenderer, exposicao = 1.22): void => {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = exposicao;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
};
