import { beforeEach, describe, expect, it, vi } from 'vitest';

const ambiente = (renderizador: string, extras: { memoria?: number; nucleos?: number; dpr?: number; toque?: boolean } = {}): void => {
  const contexto = {
    MAX_TEXTURE_SIZE: 1,
    RENDERER: 2,
    getExtension: (nome: string) => (nome === 'WEBGL_debug_renderer_info' ? { UNMASKED_RENDERER_WEBGL: 2 } : { loseContext: () => undefined }),
    getParameter: (p: number) => (p === 1 ? 16384 : renderizador),
  };
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => contexto }) });
  vi.stubGlobal('navigator', { deviceMemory: extras.memoria ?? 16, hardwareConcurrency: extras.nucleos ?? 12 });
  vi.stubGlobal('window', {
    devicePixelRatio: extras.dpr ?? 1,
    screen: { width: extras.toque ? 400 : 2560, height: extras.toque ? 860 : 1440 },
    matchMedia: () => ({ matches: !!extras.toque }),
  });
};

const carregar = async () => {
  vi.resetModules();
  return import('../../src/ui/cena3d/qualidade');
};

describe('qualidade 3D', () => {
  beforeEach(() => vi.unstubAllGlobals());

  it('em GPU dedicada usa texturas e sombras grandes e supera a densidade da tela', async () => {
    ambiente('NVIDIA GeForce RTX 4070');
    const q = await carregar();
    expect(q.nivelGrafico()).toBe('alta');
    expect(q.resolucaoDeTextura(4096)).toBe(4096);
    expect(q.tamanhoDaSombra()).toBe(4096);
    expect(q.densidadeMaxima()).toBe(1.5);
  });

  it('em aparelho modesto limita textura e densidade', async () => {
    ambiente('Adreno 610', { memoria: 3, nucleos: 4, dpr: 3, toque: true });
    const q = await carregar();
    expect(q.nivelGrafico()).toBe('media');
    expect(q.resolucaoDeTextura(4096)).toBe(2048);
    expect(q.tamanhoDaSombra()).toBe(2048);
    expect(q.densidadeMaxima()).toBe(1.5);
  });

  it('em renderizador por software desliga sombras e reduz tudo', async () => {
    ambiente('Google SwiftShader');
    const q = await carregar();
    expect(q.renderizacaoLeve()).toBe(true);
    expect(q.resolucaoDeTextura(4096)).toBe(1024);
    expect(q.tamanhoDaSombra()).toBe(0);
    expect(q.densidadeMaxima()).toBe(1);
  });

  it('baixa a resolução quando os quadros ficam lentos e volta ao máximo em repouso', async () => {
    ambiente('NVIDIA GeForce RTX 4070', { dpr: 2 });
    const q = await carregar();
    const aplicadas: number[] = [];
    const r = q.resolucaoAdaptativa((d) => aplicadas.push(d));
    expect(r.atual()).toBe(2);
    for (let i = 0; i < 40; i++) r.medir(45);
    expect(r.atual()).toBeLessThan(2);
    expect(r.atual()).toBeGreaterThanOrEqual(1);
    expect(r.repouso()).toBe(true);
    expect(r.atual()).toBe(2);
    expect(r.repouso()).toBe(false);
    expect(aplicadas[0]).toBe(2);
    expect(aplicadas.at(-1)).toBe(2);
  });

  it('a escolha da pessoa vale mais que a detecção e Auto volta a detectar', async () => {
    ambiente('Google SwiftShader');
    const q = await carregar();
    q.preferirNivel('alta');
    expect(q.nivelGrafico()).toBe('alta');
    expect(q.resolucaoDeTextura(4096)).toBe(4096);
    expect(q.tamanhoDaSombra()).toBe(4096);
    q.preferirNivel('media');
    expect(q.resolucaoDeTextura(4096)).toBe(2048);
    q.preferirNivel('auto');
    expect(q.nivelGrafico()).toBe('leve');
  });

  it('ignora medições absurdas, como a volta de uma aba escondida', async () => {
    ambiente('NVIDIA GeForce RTX 4070', { dpr: 2 });
    const q = await carregar();
    const r = q.resolucaoAdaptativa(() => undefined);
    for (let i = 0; i < 40; i++) r.medir(900);
    expect(r.atual()).toBe(2);
  });
});
