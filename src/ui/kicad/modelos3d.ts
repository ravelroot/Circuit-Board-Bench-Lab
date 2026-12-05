import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Footprint, ProjetoPcb } from '../../pcb/modelo';
import { dadosDaCor, faixasDoValor, lerValorResistor } from '../../app/calculos';
import { COR_COBRE, corAcabamento, gradeFurosCanvas, ldrCanvas, listrasCanvas, luminancia, malhaCanvas, misturar, rotuloCanvas, submoduloCanvas, tampaCapacitorCanvas } from './texturas';

export interface Materiais {
  readonly epoxi: THREE.MeshStandardMaterial;
  readonly plastico: THREE.MeshStandardMaterial;
  readonly metal: THREE.MeshStandardMaterial;
  readonly aluminio: THREE.MeshStandardMaterial;
  readonly ouro: THREE.MeshStandardMaterial;
  readonly estanho: THREE.MeshStandardMaterial;
  readonly ceramica: THREE.MeshStandardMaterial;
  readonly branco: THREE.MeshStandardMaterial;
  readonly vidro: THREE.MeshPhysicalMaterial;
  readonly escuro: THREE.MeshStandardMaterial;
  readonly substrato: THREE.MeshStandardMaterial;
  readonly fita: THREE.MeshStandardMaterial;
  readonly borracha: THREE.MeshStandardMaterial;
  readonly fr4: THREE.MeshStandardMaterial;
}

export class Fabrica {
  readonly m: Materiais;
  private readonly descartaveis: { dispose: () => void }[] = [];
  private readonly cacheCor = new Map<string, THREE.MeshStandardMaterial>();
  private readonly cacheTextura = new Map<string, THREE.CanvasTexture>();

  constructor(
    private readonly projeto: ProjetoPcb,
    private readonly anisotropia: number,
  ) {
    const std = (cor: string, metalness: number, roughness: number): THREE.MeshStandardMaterial => this.guardar(new THREE.MeshStandardMaterial({ color: cor, metalness, roughness }));
    const metalAcabamento = corAcabamento(projeto);
    this.m = {
      epoxi: std('#17171a', 0, 0.42),
      plastico: std('#1a1a1c', 0, 0.62),
      metal: std('#dfe2e6', 1, 0.24),
      aluminio: std('#b7bcc2', 0.85, 0.42),
      ouro: std('#e6c068', 1, 0.22),
      estanho: std(metalAcabamento === '#d8b55c' ? '#d6d8db' : '#cfd2d6', 1, 0.34),
      ceramica: std('#b9956a', 0, 0.62),
      branco: std('#f1f1ef', 0, 0.42),
      vidro: this.guardar(new THREE.MeshPhysicalMaterial({ color: '#04060a', metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, reflectivity: 0.6 })),
      escuro: std('#050506', 0, 0.8),
      substrato: std('#203a2c', 0, 0.55),
      fita: std('#c98e3c', 0.1, 0.5),
      borracha: std('#131313', 0, 0.85),
      fr4: std('#b4a46e', 0, 0.8),
    };
  }

  guardar<T extends { dispose: () => void }>(item: T): T {
    this.descartaveis.push(item);
    return item;
  }

  cor(c: string, metalness = 0, roughness = 0.5): THREE.MeshStandardMaterial {
    const chave = `${c}:${metalness}:${roughness}`;
    const existente = this.cacheCor.get(chave);
    if (existente) return existente;
    const novo = this.guardar(new THREE.MeshStandardMaterial({ color: c, metalness, roughness }));
    this.cacheCor.set(chave, novo);
    return novo;
  }

  textura(chave: string, gerar: () => HTMLCanvasElement): THREE.CanvasTexture {
    const existente = this.cacheTextura.get(chave);
    if (existente) return existente;
    const t = this.guardar(new THREE.CanvasTexture(gerar()));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = this.anisotropia;
    this.cacheTextura.set(chave, t);
    return t;
  }

  caixa(l: number, a: number, h: number, material: THREE.Material | THREE.Material[]): THREE.Mesh {
    const g = this.guardar(new THREE.BoxGeometry(Math.max(0.01, l), Math.max(0.01, a), Math.max(0.01, h)));
    const mesh = new THREE.Mesh(g, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  arredondada(l: number, a: number, h: number, raio: number, material: THREE.Material): THREE.Mesh {
    const r = Math.max(0.01, Math.min(raio, l / 2 - 0.01, a / 2 - 0.01, h / 2 - 0.01));
    const g = this.guardar(new RoundedBoxGeometry(Math.max(0.02, l), Math.max(0.02, a), Math.max(0.02, h), 3, r));
    const mesh = new THREE.Mesh(g, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  cilindro(r: number, h: number, material: THREE.Material | THREE.Material[], segmentos = 32): THREE.Mesh {
    const g = this.guardar(new THREE.CylinderGeometry(Math.max(0.01, r), Math.max(0.01, r), Math.max(0.01, h), segmentos));
    g.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(g, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  rotulo(texto: string, cor: string, l: number, a: number): THREE.Mesh {
    const t = this.textura(`rot:${texto}:${cor}:${l.toFixed(1)}:${a.toFixed(1)}`, () => rotuloCanvas(texto, cor, l, a));
    const material = this.guardar(new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, metalness: 0, depthWrite: false }));
    const g = this.guardar(new THREE.PlaneGeometry(l, a));
    return new THREE.Mesh(g, material);
  }

  instancias(geo: THREE.BufferGeometry, material: THREE.Material, posicoes: readonly (readonly [number, number, number])[]): THREE.InstancedMesh {
    this.guardar(geo);
    const inst = new THREE.InstancedMesh(geo, material, Math.max(1, posicoes.length));
    const m = new THREE.Matrix4();
    posicoes.forEach(([x, y, z], i) => {
      m.makeTranslation(x, y, z);
      inst.setMatrixAt(i, m);
    });
    inst.count = posicoes.length;
    inst.castShadow = true;
    inst.receiveShadow = true;
    return inst;
  }

  descartar(): void {
    for (const d of this.descartaveis) d.dispose();
    this.descartaveis.length = 0;
    this.cacheCor.clear();
    this.cacheTextura.clear();
  }

  get acabamento(): string {
    return corAcabamento(this.projeto);
  }
}

const em = (obj: THREE.Object3D, x: number, y: number, z: number): THREE.Object3D => {
  obj.position.set(x, y, z);
  return obj;
};

const conectorMetalico = (fab: Fabrica, D: number, W: number, H: number, rotulo: string | undefined, cor: string | undefined): THREE.Group => {
  const g = new THREE.Group();
  const nome = (rotulo ?? '').toUpperCase();
  const casca = fab.cor('#e3e6ea', 1, 0.22);
  const escovado = fab.cor('#cdd1d6', 1, 0.34);
  const fundo = fab.m.escuro;
  const pequeno = H <= 4.2 || /C$|USB-C|HDMI|MICRO|µ/.test(nome);
  const rj45 = nome.includes('RJ45') || nome.includes('ETH');
  const usbA = !pequeno && nome.includes('USB');
  const face = D / 2;
  const raio = pequeno ? Math.min(H, W) * 0.45 : Math.min(0.6, H * 0.08);
  const corpo = fab.arredondada(D, W, H, raio, casca);
  corpo.position.set(0, 0, H / 2);
  g.add(corpo);
  const boca = (largura: number, altura: number, zc: number, profundidade = Math.min(D * 0.7, 6)): void => {
    const r = pequeno ? Math.min(largura, altura) * 0.45 : Math.min(0.35, altura * 0.12);
    const furo = fab.arredondada(profundidade, largura, altura, r, fundo);
    furo.position.set(face - profundidade / 2 + 0.04, 0, zc);
    g.add(furo);
    const moldura = fab.arredondada(0.18, largura + 0.5, altura + 0.5, r + 0.2, escovado);
    moldura.position.set(face + 0.02, 0, zc);
    g.add(moldura);
  };
  if (usbA) {
    const portas = H > W * 0.8 ? 2 : 1;
    const insercao = cor ? fab.cor(cor, 0, 0.42) : fab.cor('#18181b', 0, 0.5);
    for (let i = 0; i < portas; i++) {
      const zc = portas === 2 ? H * (i === 0 ? 0.27 : 0.73) : H / 2;
      const alturaBoca = Math.min(H / portas - 1.6, 5.4);
      boca(W * 0.86, alturaBoca, zc);
      const lingua = fab.caixa(Math.min(D * 0.62, 5.2), W * 0.64, alturaBoca * 0.3, insercao);
      lingua.position.set(face - Math.min(D * 0.62, 5.2) / 2 - 0.25, 0, zc + alturaBoca * 0.16);
      g.add(lingua);
      for (const s of [-1, 1]) {
        const mola = fab.caixa(0.6, 1.2, 0.12, escovado);
        mola.position.set(face - 0.5, s * W * 0.22, zc + alturaBoca / 2 + 0.02);
        g.add(mola);
      }
    }
    const nervura = fab.caixa(D * 0.7, W * 0.5, 0.12, escovado);
    nervura.position.set(-D * 0.05, 0, H + 0.02);
    g.add(nervura);
  } else if (rj45) {
    const alturaBoca = H * 0.58;
    boca(W * 0.72, alturaBoca, H * 0.42, Math.min(D * 0.8, 12));
    const trava = fab.caixa(0.3, W * 0.28, alturaBoca * 0.22, fundo);
    trava.position.set(face + 0.06, 0, H * 0.42 - alturaBoca * 0.5);
    g.add(trava);
    const ledVerde = fab.guardar(new THREE.MeshStandardMaterial({ color: '#36d66a', emissive: '#36d66a', emissiveIntensity: 0.8, roughness: 0.3 }));
    const ledAmbar = fab.guardar(new THREE.MeshStandardMaterial({ color: '#ffb020', emissive: '#ffb020', emissiveIntensity: 0.6, roughness: 0.3 }));
    for (const [s, mat] of [[-1, ledVerde], [1, ledAmbar]] as const) {
      const led = fab.caixa(0.2, W * 0.12, H * 0.1, mat);
      led.position.set(face + 0.08, s * W * 0.36, H * 0.86);
      g.add(led);
    }
    for (let i = 0; i < 3; i++) {
      const ranhura = fab.caixa(D * 0.5, 0.35, 0.1, escovado);
      ranhura.position.set(-D * 0.1, (i - 1) * W * 0.22, H + 0.02);
      g.add(ranhura);
    }
  } else {
    const alturaBoca = pequeno ? H * 0.62 : H * 0.55;
    boca(W * (pequeno ? 0.82 : 0.78), alturaBoca, H / 2, Math.min(D * 0.6, 5));
    const lingua = fab.caixa(Math.min(D * 0.5, 3.5), W * 0.56, alturaBoca * 0.22, fab.cor(cor ?? '#1c1c1f', 0, 0.5));
    lingua.position.set(face - Math.min(D * 0.5, 3.5) / 2 - 0.2, 0, H / 2);
    g.add(lingua);
  }
  for (const s of [-1, 1]) {
    const aba = fab.caixa(Math.min(1.6, D * 0.2), 0.3, Math.min(1.2, H * 0.4), escovado);
    aba.position.set(-D * 0.2, s * (W / 2 + 0.12), Math.min(1.2, H * 0.4) / 2);
    g.add(aba);
  }
  return g;
};

const conectorPlastico = (fab: Fabrica, D: number, W: number, H: number, cor: string, rotulo: string | undefined): THREE.Group => {
  const g = new THREE.Group();
  const plastico = fab.cor(cor, 0, 0.55);
  const corpo = fab.arredondada(D, W, H, Math.min(0.5, H * 0.1), plastico);
  corpo.position.set(0, 0, H / 2);
  g.add(corpo);
  const face = D / 2;
  if (H <= 3.5 && W >= D * 1.8) {
    const trava = fab.arredondada(D * 0.42, W * 0.96, Math.max(0.4, H * 0.36), 0.15, fab.cor('#5a4a3a', 0, 0.5));
    trava.position.set(face - D * 0.2, 0, H + Math.max(0.4, H * 0.36) / 2);
    g.add(trava);
    const fenda = fab.caixa(0.3, W * 0.86, H * 0.3, fab.m.escuro);
    fenda.position.set(face + 0.01, 0, H * 0.55);
    g.add(fenda);
  } else if (H >= 5 && Math.max(W, H) <= 14) {
    const r = Math.min(W, H) * 0.32;
    const comprimento = Math.min(2.2, D * 0.3);
    const cano = fab.cilindro(r, comprimento, plastico, 32);
    cano.rotation.y = Math.PI / 2;
    cano.position.set(face + comprimento / 2, 0, H / 2);
    g.add(cano);
    const furo = fab.cilindro(r * 0.55, 0.2, fab.m.escuro, 24);
    furo.rotation.y = Math.PI / 2;
    furo.position.set(face + comprimento + 0.05, 0, H / 2);
    g.add(furo);
  } else {
    const fenda = fab.arredondada(0.4, W * 0.8, H * 0.5, 0.15, fab.m.escuro);
    fenda.position.set(face + 0.05, 0, H * 0.5);
    g.add(fenda);
  }
  if (rotulo) {
    const r = fab.rotulo(rotulo, '#d8d8d8', Math.min(D * 0.8, 10), Math.min(W * 0.5, 4));
    r.position.set(0, 0, H + 0.02);
    g.add(r);
  }
  return g;
};

const direcaoSaida = (f: Footprint, p: ProjetoPcb): [number, number] => {
  const c = f.corpo;
  const distancias: [number, [number, number]][] = [
    [c.x, [-1, 0]],
    [p.largura - (c.x + c.l), [1, 0]],
    [c.y, [0, 1]],
    [p.altura - (c.y + c.a), [0, -1]],
  ];
  distancias.sort((a, b) => a[0] - b[0]);
  return distancias[0]?.[1] ?? [1, 0];
};

export const construirModelo = (f: Footprint, p: ProjetoPcb, fab: Fabrica): THREE.Group => {
  const g = new THREE.Group();
  const c = f.comp;
  const { l, a } = c;
  const z = Math.max(0.05, c.z);
  const cx = c.x + l / 2;
  const cy = -(c.y + a / 2);
  const menor = Math.min(l, a);
  const maior = Math.max(l, a);
  const horizontal = l >= a;
  const m = fab.m;
  const adicionar = (obj: THREE.Object3D, x = cx, y = cy, zz = 0): void => {
    g.add(em(obj, x, y, zz));
  };
  const rotuloTopo = (texto: string | undefined, cor: string, altura: number, escala = 0.82): void => {
    if (!texto) return;
    const r = fab.rotulo(texto, cor, l * escala, a * escala);
    adicionar(r, cx, cy, altura + 0.012);
  };
  const pernas = (largura: number, altura: number, zc: number, material: THREE.Material): void => {
    const posicoes = f.pads.filter((pd) => pd.numero !== 'EP').map((pd) => [pd.x, -pd.y, zc] as const);
    if (posicoes.length) g.add(fab.instancias(new THREE.BoxGeometry(largura, largura, altura), material, posicoes));
  };

  switch (f.modelo) {
    case 'qfn':
    case 'qfp':
    case 'soic':
    case 'sot': {
      const corpo = fab.caixa(l, a, z, m.epoxi);
      adicionar(corpo, cx, cy, z / 2);
      const primeiro = f.pads[0];
      const tamanhoPerna = primeiro ? Math.min(primeiro.l, primeiro.a) * 0.62 : 0.25;
      if (f.modelo !== 'qfn') pernas(tamanhoPerna, Math.min(0.35, z * 0.4), Math.min(0.35, z * 0.4) / 2, m.estanho);
      else pernas(tamanhoPerna, 0.12, 0.06, m.estanho);
      rotuloTopo(c.rotulo, '#b9b9b9', z, 0.78);
      const ponto = fab.cilindro(Math.max(0.12, menor * 0.05), 0.02, m.escuro, 16);
      adicionar(ponto, c.x + Math.max(0.35, menor * 0.12), -(c.y + Math.max(0.35, menor * 0.12)), z + 0.012);
      break;
    }
    case 'dip': {
      const corpo = fab.arredondada(l, a, z * 0.82, 0.25, m.epoxi);
      adicionar(corpo, cx, cy, z * 0.18 + (z * 0.82) / 2);
      pernas(0.5, z * 0.5, z * 0.25, m.estanho);
      rotuloTopo(c.rotulo, '#c7c7c7', z, 0.72);
      const entalhe = fab.cilindro(menor * 0.12, 0.03, m.escuro, 20);
      adicionar(entalhe, horizontal ? c.x + 0.6 : cx, horizontal ? cy : -(c.y + 0.6), z + 0.012);
      break;
    }
    case 'bga': {
      const base = fab.caixa(l, a, z * 0.3, m.substrato);
      adicionar(base, cx, cy, (z * 0.3) / 2);
      const tampa = fab.arredondada(l * 0.86, a * 0.86, z * 0.7, 0.3, m.metal);
      adicionar(tampa, cx, cy, z * 0.3 + (z * 0.7) / 2);
      rotuloTopo(c.rotulo, '#3c3f44', z, 0.6);
      break;
    }
    case 'blindagem': {
      const tampa = fab.caixa(l, a, z, m.metal);
      adicionar(tampa, cx, cy, z / 2);
      rotuloTopo(c.rotulo, '#4a4d52', z, 0.7);
      break;
    }
    case 'caixa': {
      const corpo = fab.arredondada(l, a, z, 0.4, fab.cor(c.cor ?? '#2563c9', 0, 0.45));
      adicionar(corpo, cx, cy, z / 2);
      rotuloTopo(c.rotulo, '#ffffff', z, 0.7);
      break;
    }
    case 'conector': {
      const plastico = c.cor !== undefined && luminancia(c.cor) < 0.3;
      const [dx, dy] = direcaoSaida(f, p);
      const profundidade = dx ? l : a;
      const largura = dx ? a : l;
      const detalhe = plastico ? conectorPlastico(fab, profundidade, largura, z, c.cor ?? '#1a1a1c', c.rotulo) : conectorMetalico(fab, profundidade, largura, z, c.rotulo, c.cor);
      detalhe.rotation.z = Math.atan2(dy, dx);
      adicionar(detalhe, cx, cy, 0);
      break;
    }
    case 'botao': {
      const base = fab.caixa(l, a, z * 0.45, m.metal);
      adicionar(base, cx, cy, (z * 0.45) / 2);
      const atuador = fab.cilindro(menor * 0.3, z * 0.55, c.cor ? fab.cor(c.cor, 0, 0.5) : m.plastico, 28);
      adicionar(atuador, cx, cy, z * 0.45 + (z * 0.55) / 2);
      pernas(0.45, 0.25, 0.125, m.estanho);
      if (c.rotulo) rotuloTopo(c.rotulo, '#ffffff', z, 0.5);
      break;
    }
    case 'led-smd': {
      const base = fab.caixa(l, a, z * 0.55, m.branco);
      adicionar(base, cx, cy, (z * 0.55) / 2);
      const corLed = c.cor ?? '#ff4d3d';
      const lente = fab.guardar(new THREE.MeshStandardMaterial({ color: corLed, emissive: corLed, emissiveIntensity: 0.9, roughness: 0.2, transparent: true, opacity: 0.92 }));
      const topo = fab.caixa(l * 0.86, a * 0.86, z * 0.45, lente);
      adicionar(topo, cx, cy, z * 0.55 + (z * 0.45) / 2);
      break;
    }
    case 'led-tht': {
      const corLed = c.cor ?? '#ff3b30';
      const lente = fab.guardar(new THREE.MeshPhysicalMaterial({ color: corLed, emissive: corLed, emissiveIntensity: 0.5, roughness: 0.12, transmission: 0.35, thickness: 1.2, transparent: true, opacity: 0.84, clearcoat: 1, clearcoatRoughness: 0.05 }));
      const r = menor * 0.45;
      const base = 0.9;
      const corpo = fab.cilindro(r, z - r - base, lente, 40);
      adicionar(corpo, cx, cy, base + (z - r - base) / 2);
      const cupula = new THREE.Mesh(fab.guardar(new THREE.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2)), lente);
      cupula.rotation.x = Math.PI / 2;
      adicionar(cupula, cx, cy, z - r);
      const aba = new THREE.Shape();
      const ra = r * 1.13;
      const corte = Math.acos(0.82);
      aba.absarc(0, 0, ra, corte, Math.PI * 2 - corte, false);
      aba.lineTo(ra * Math.cos(corte), ra * Math.sin(corte));
      const geoAba = fab.guardar(new THREE.ExtrudeGeometry(aba, { depth: 0.9, bevelEnabled: false, curveSegments: 40 }));
      const flange = new THREE.Mesh(geoAba, lente);
      flange.castShadow = true;
      flange.rotation.z = horizontal ? 0 : Math.PI / 2;
      adicionar(flange, cx, cy, 0);
      const alturaInterna = (z - r) * 0.55;
      const bigorna = fab.caixa(r * 0.62, 0.35, alturaInterna * 0.6, m.aluminio);
      adicionar(bigorna, cx + (horizontal ? r * 0.32 : 0), cy - (horizontal ? 0 : r * 0.32), base + alturaInterna * 0.3);
      const poste = fab.caixa(r * 0.22, 0.35, alturaInterna, m.aluminio);
      adicionar(poste, cx - (horizontal ? r * 0.4 : 0), cy + (horizontal ? 0 : r * 0.4), base + alturaInterna / 2);
      const chip = fab.caixa(0.35, 0.35, 0.2, fab.cor('#2a2a2a', 0, 0.4));
      adicionar(chip, cx + (horizontal ? r * 0.32 : 0), cy - (horizontal ? 0 : r * 0.32), base + alturaInterna * 0.6 + 0.1);
      break;
    }
    case 'barra': {
      const corpo = fab.caixa(l, a, Math.min(z, 2.5), m.plastico);
      adicionar(corpo, cx, cy, Math.min(z, 2.5) / 2);
      const alto = Math.min(z, 2.5) + 6;
      const posicoes = f.pads.map((pd) => [pd.x, -pd.y, alto / 2] as const);
      g.add(fab.instancias(new THREE.BoxGeometry(0.64, 0.64, alto), m.ouro, posicoes));
      break;
    }
    case 'femea': {
      const cols = Math.max(1, Math.round(l / 2.54));
      const linhas = Math.max(1, Math.round(a / 2.54));
      const topo = fab.guardar(new THREE.MeshStandardMaterial({ map: fab.textura(`furos:${cols}:${linhas}`, () => gradeFurosCanvas(cols, linhas)), roughness: 0.6 }));
      const corpo = fab.caixa(l, a, z, [m.plastico, m.plastico, m.plastico, m.plastico, topo, m.plastico]);
      adicionar(corpo, cx, cy, z / 2);
      break;
    }
    case 'slot': {
      const corpo = fab.caixa(l, a, z, m.plastico);
      adicionar(corpo, cx, cy, z / 2);
      const ranhura = fab.caixa(horizontal ? l * 0.94 : a * 0.28, horizontal ? a * 0.28 : l * 0.94, 0.04, m.escuro);
      if (!horizontal) ranhura.rotation.z = Math.PI / 2;
      adicionar(ranhura, cx, cy, z + 0.02);
      const travaA = fab.caixa(horizontal ? 2.4 : l * 1.1, horizontal ? a * 1.1 : 2.4, z + 1.6, m.branco);
      const travaB = fab.caixa(horizontal ? 2.4 : l * 1.1, horizontal ? a * 1.1 : 2.4, z + 1.6, m.branco);
      adicionar(travaA, horizontal ? c.x + 1.2 : cx, horizontal ? cy : -(c.y + 1.2), (z + 1.6) / 2);
      adicionar(travaB, horizontal ? c.x + l - 1.2 : cx, horizontal ? cy : -(c.y + a - 1.2), (z + 1.6) / 2);
      if (c.rotulo) {
        const r = fab.rotulo(c.rotulo, '#8a8a8a', horizontal ? Math.min(l * 0.3, 40) : a * 0.25, horizontal ? a * 0.9 : Math.min(l * 0.9, 6));
        if (!horizontal) r.rotation.z = Math.PI / 2;
        adicionar(r, horizontal ? c.x + l * 0.2 : cx, horizontal ? cy : -(c.y + a * 0.2), z + 0.05);
      }
      break;
    }
    case 'eletrolitico': {
      const r = menor / 2;
      const manga = c.cor ?? '#1c2f6e';
      const lado = fab.guardar(new THREE.MeshStandardMaterial({ map: fab.textura(`manga:${manga}`, () => listrasCanvas(manga, [[0.08, 0.2, '#c9ccd1']])), roughness: 0.45 }));
      const tampa = fab.guardar(new THREE.MeshStandardMaterial({ map: fab.textura('tampa', tampaCapacitorCanvas), metalness: 0.8, roughness: 0.35 }));
      const corpo = fab.cilindro(r, z, [lado, tampa, m.plastico], 40);
      adicionar(corpo, cx, cy, z / 2);
      if (c.rotulo) {
        const rot = fab.rotulo(c.rotulo, '#e5e5e5', r * 1.1, r * 0.5);
        adicionar(rot, cx, cy - r * 0.55, z + 0.02);
      }
      break;
    }
    case 'mlcc': {
      const corpo = fab.caixa(l, a, z, m.ceramica);
      adicionar(corpo, cx, cy, z / 2);
      const ponta = horizontal ? l * 0.2 : a * 0.2;
      for (const s of [-1, 1]) {
        const tampa = fab.caixa(horizontal ? ponta : l * 1.02, horizontal ? a * 1.02 : ponta, z * 1.02, m.estanho);
        adicionar(tampa, cx + (horizontal ? s * (l / 2 - ponta / 2) : 0), cy + (horizontal ? 0 : s * (a / 2 - ponta / 2)), z / 2);
      }
      if (c.rotulo) rotuloTopo(c.rotulo, '#3a2a1a', z, 0.55);
      break;
    }
    case 'resistor-smd':
    case 'indutor': {
      const corpo = f.modelo === 'indutor' ? fab.arredondada(l, a, z, Math.min(l, a) * 0.15, fab.cor('#2d2d30', 0, 0.75)) : fab.caixa(l, a, z, m.epoxi);
      adicionar(corpo, cx, cy, z / 2);
      if (f.modelo === 'resistor-smd') {
        const ponta = maior * 0.18;
        for (const s of [-1, 1]) {
          const tampa = fab.caixa(horizontal ? ponta : l * 1.02, horizontal ? a * 1.02 : ponta, z * 1.02, m.estanho);
          adicionar(tampa, cx + (horizontal ? s * (l / 2 - ponta / 2) : 0), cy + (horizontal ? 0 : s * (a / 2 - ponta / 2)), z / 2);
        }
      }
      rotuloTopo(c.rotulo ?? (f.modelo === 'indutor' ? '101' : '103'), '#e8e8e8', z, 0.6);
      break;
    }
    case 'resistor-tht':
    case 'diodo-tht': {
      const r = Math.min(menor * 0.45, z / 2);
      const comprimento = maior * 0.7;
      const ehResistor = f.modelo === 'resistor-tht';
      const valor = ehResistor ? (lerValorResistor(c.rotulo) ?? 1000) : 0;
      const cores = ehResistor ? (faixasDoValor(valor, 4, 5) ?? faixasDoValor(1000, 4, 5) ?? []) : [];
      const posicoes: readonly (readonly [number, number])[] = [[0.17, 0.23], [0.3, 0.36], [0.43, 0.49], [0.74, 0.8]];
      const faixas: [number, number, string][] = ehResistor ? cores.map((cor, i) => [posicoes[i]![0], posicoes[i]![1], dadosDaCor(cor).hex]) : [[0.8, 0.9, '#c9ccd1']];
      const corpoCor = ehResistor ? '#d9c39a' : '#141414';
      const chave = `faixas:${f.modelo}:${cores.join('-')}`;
      const textura = fab.textura(chave, () => listrasCanvas(corpoCor, faixas, false));
      const material = fab.guardar(new THREE.MeshPhysicalMaterial({ map: textura, roughness: ehResistor ? 0.42 : 0.3, clearcoat: ehResistor ? 0.6 : 0.3, clearcoatRoughness: 0.35 }));
      const perfil: THREE.Vector2[] = [];
      const passos = 48;
      for (let i = 0; i <= passos; i++) {
        const t = i / passos;
        const ponta = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 10)));
        const ombro = ehResistor ? 0.84 + 0.16 * (1 - Math.min(1, Math.max(0, (Math.min(t, 1 - t) - 0.16) / 0.07))) : 1;
        perfil.push(new THREE.Vector2(Math.max(0.001, r * ponta * ombro), (t - 0.5) * comprimento));
      }
      const geo = fab.guardar(new THREE.LatheGeometry(perfil, 32));
      const corpo = new THREE.Mesh(geo, material);
      corpo.castShadow = true;
      corpo.rotation.z = horizontal ? Math.PI / 2 : 0;
      adicionar(corpo, cx, cy, r + 0.4);
      for (const pd of f.pads) {
        const perna = fab.cilindro(0.3, r + 0.4, m.estanho, 10);
        adicionar(perna, pd.x, -pd.y, (r + 0.4) / 2);
      }
      const fio = fab.cilindro(0.3, maior + 1.4, m.estanho, 10);
      fio.rotation.set(horizontal ? 0 : Math.PI / 2, horizontal ? Math.PI / 2 : 0, 0);
      adicionar(fio, cx, cy, r + 0.4);
      break;
    }
    case 'to92': {
      const corpoAltura = Math.min(5, z * 0.62);
      const base = z - corpoAltura;
      const raio = Math.max(l, a) / 2;
      const plano = Math.min(raio * 0.62, raio - Math.min(l, a) * 0.2);
      const meio = Math.sqrt(Math.max(0, raio * raio - plano * plano));
      const forma = new THREE.Shape();
      forma.moveTo(-meio, -plano);
      forma.absarc(0, 0, raio, Math.atan2(-plano, -meio) + Math.PI * 2, Math.atan2(-plano, meio), true);
      forma.lineTo(-meio, -plano);
      const geo = fab.guardar(new THREE.ExtrudeGeometry(forma, { depth: corpoAltura, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.12, bevelSegments: 2, curveSegments: 32 }));
      const corpo = new THREE.Mesh(geo, fab.cor(c.cor ?? '#1b1b1d', 0, 0.55));
      corpo.castShadow = true;
      corpo.receiveShadow = true;
      corpo.rotation.z = horizontal ? 0 : Math.PI / 2;
      adicionar(corpo, cx, cy, base);
      if (c.rotulo) {
        const r = fab.rotulo(c.rotulo, '#c9c9c9', meio * 1.8, corpoAltura * 0.36);
        r.rotation.x = Math.PI / 2;
        if (!horizontal) r.rotation.y = Math.PI / 2;
        adicionar(r, cx + (horizontal ? 0 : plano + 0.17), cy + (horizontal ? -plano - 0.17 : 0), base + corpoAltura * 0.6);
      }
      for (const pd of f.pads) {
        const perna = fab.caixa(0.45, 0.4, base + 0.6, m.estanho);
        adicionar(perna, pd.x, -pd.y, (base + 0.6) / 2);
      }
      break;
    }
    case 'to220': {
      const total = z >= 6 ? z : 15;
      const pernas3 = total * 0.2;
      const corpoAltura = (total - pernas3) * 0.58;
      const abaAltura = total - pernas3;
      const largura = Math.max(l, a);
      const profundidade = Math.min(l, a);
      const sub = new THREE.Group();
      const corpo = fab.arredondada(largura, profundidade * 0.78, corpoAltura, 0.25, fab.cor(c.cor ?? '#1b1b1d', 0, 0.5));
      corpo.position.set(0, -profundidade * 0.11, pernas3 + corpoAltura / 2);
      sub.add(corpo);
      const forma = new THREE.Shape();
      forma.moveTo(-largura / 2, 0);
      forma.lineTo(largura / 2, 0);
      forma.lineTo(largura / 2, abaAltura);
      forma.lineTo(-largura / 2, abaAltura);
      forma.lineTo(-largura / 2, 0);
      const furo = new THREE.Path();
      furo.absarc(0, corpoAltura + (abaAltura - corpoAltura) * 0.5, Math.min(1.8, largura * 0.18), 0, Math.PI * 2, true);
      forma.holes.push(furo);
      const geoAba = fab.guardar(new THREE.ExtrudeGeometry(forma, { depth: profundidade * 0.29, bevelEnabled: false, curveSegments: 28 }));
      geoAba.rotateX(Math.PI / 2);
      const aba = new THREE.Mesh(geoAba, m.estanho);
      aba.castShadow = true;
      aba.receiveShadow = true;
      aba.position.set(0, profundidade / 2, pernas3);
      sub.add(aba);
      if (c.rotulo) {
        const rot = fab.rotulo(c.rotulo, '#cfcfcf', largura * 0.82, corpoAltura * 0.3);
        rot.rotation.x = Math.PI / 2;
        rot.position.set(0, -profundidade * 0.5 - 0.012, pernas3 + corpoAltura * 0.55);
        sub.add(rot);
      }
      sub.rotation.z = horizontal ? 0 : Math.PI / 2;
      adicionar(sub, cx, cy, 0);
      for (const pd of f.pads) {
        const perna = fab.caixa(0.8, 0.5, pernas3 + 0.4, m.estanho);
        adicionar(perna, pd.x, -pd.y, (pernas3 + 0.4) / 2);
      }
      break;
    }
    case 'ldr': {
      const raio = menor / 2;
      const topo = fab.guardar(new THREE.MeshPhysicalMaterial({ map: fab.textura('ldr', ldrCanvas), roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 }));
      const lado = fab.cor('#d9c7a4', 0, 0.6);
      const disco = fab.cilindro(raio, Math.min(2, z * 0.7), [lado, topo, lado], 40);
      const alto = Math.max(0.6, z - Math.min(2, z * 0.7));
      adicionar(disco, cx, cy, alto + Math.min(2, z * 0.7) / 2);
      for (const pd of f.pads) {
        const perna = fab.cilindro(0.25, alto + 0.2, m.estanho, 10);
        adicionar(perna, pd.x, -pd.y, (alto + 0.2) / 2);
      }
      break;
    }
    case 'diodo-smd': {
      const corpo = fab.caixa(l, a, z, m.epoxi);
      adicionar(corpo, cx, cy, z / 2);
      const faixa = fab.caixa(horizontal ? l * 0.1 : l * 0.95, horizontal ? a * 0.95 : a * 0.1, 0.03, fab.cor('#c9ccd1', 0.3, 0.4));
      adicionar(faixa, horizontal ? c.x + l * 0.82 : cx, horizontal ? cy : -(c.y + a * 0.82), z + 0.015);
      if (c.rotulo) rotuloTopo(c.rotulo, '#bdbdbd', z, 0.55);
      break;
    }
    case 'cristal': {
      if (z >= 2.5) {
        const lata = fab.arredondada(l, a, z, menor * 0.48, m.metal);
        adicionar(lata, cx, cy, z / 2);
      } else {
        const base = fab.caixa(l, a, z * 0.35, m.ceramica);
        adicionar(base, cx, cy, (z * 0.35) / 2);
        const tampa = fab.caixa(l * 0.9, a * 0.9, z * 0.65, m.metal);
        adicionar(tampa, cx, cy, z * 0.35 + (z * 0.65) / 2);
      }
      rotuloTopo(c.rotulo, '#43464a', z, 0.7);
      break;
    }
    case 'dissipador': {
      const base = Math.min(1.6, z * 0.2);
      const placa = fab.caixa(l, a, base, m.aluminio);
      adicionar(placa, cx, cy, base / 2);
      const n = Math.max(3, Math.floor(maior / 1.8));
      const passo = maior / n;
      const posicoes: [number, number, number][] = [];
      for (let i = 0; i < n; i++) {
        const t = -maior / 2 + passo * (i + 0.5);
        posicoes.push(horizontal ? [cx + t, cy, base + (z - base) / 2] : [cx, cy + t, base + (z - base) / 2]);
      }
      g.add(fab.instancias(new THREE.BoxGeometry(horizontal ? Math.min(0.7, passo * 0.45) : l, horizontal ? a : Math.min(0.7, passo * 0.45), z - base), m.aluminio, posicoes));
      if (c.rotulo) {
        const r = fab.rotulo(c.rotulo, '#ffffff', Math.min(l * 0.7, 30), Math.min(a * 0.5, 8));
        adicionar(r, cx, cy, z + 0.05);
      }
      break;
    }
    case 'bateria': {
      const suporte = fab.caixa(l * 1.04, a * 1.04, z * 0.4, m.plastico);
      adicionar(suporte, cx, cy, (z * 0.4) / 2);
      const celula = fab.cilindro(menor / 2, z * 0.6, m.metal, 40);
      adicionar(celula, cx, cy, z * 0.4 + (z * 0.6) / 2);
      const mais = fab.rotulo('CR2032 +', '#5a5d61', menor * 0.8, menor * 0.35);
      adicionar(mais, cx, cy, z + 0.02);
      break;
    }
    case 'borne': {
      const corpo = fab.caixa(l, a, z, fab.cor(c.cor ?? '#1f5fbf', 0, 0.45));
      adicionar(corpo, cx, cy, z / 2);
      for (const pd of f.pads) {
        const parafuso = fab.cilindro(Math.min(menor, 5.08) * 0.28, 0.4, m.metal, 24);
        adicionar(parafuso, pd.x, -pd.y, z + 0.2);
        const fenda = fab.caixa(Math.min(menor, 5.08) * 0.5, 0.25, 0.1, m.escuro);
        adicionar(fenda, pd.x, -pd.y, z + 0.42);
      }
      break;
    }
    case 'trimpot': {
      const corpo = fab.caixa(l, a, z, fab.cor(c.cor ?? '#2b6cc4', 0, 0.45));
      adicionar(corpo, cx, cy, z / 2);
      const rotor = fab.cilindro(menor * 0.32, 0.5, m.branco, 28);
      adicionar(rotor, cx, cy, z + 0.25);
      const fenda = fab.caixa(menor * 0.5, 0.25, 0.08, m.escuro);
      adicionar(fenda, cx, cy, z + 0.52);
      break;
    }
    case 'soquete': {
      const espessura = Math.max(2, menor * 0.1);
      const borda = (bl: number, ba: number, x: number, y: number, h: number, mat: THREE.Material): void => adicionar(fab.caixa(bl, ba, h, mat), x, y, h / 2);
      borda(l, espessura, cx, -(c.y + espessura / 2), z * 0.6, m.plastico);
      borda(l, espessura, cx, -(c.y + a - espessura / 2), z * 0.6, m.plastico);
      borda(espessura, a, c.x + espessura / 2, cy, z * 0.6, m.plastico);
      borda(espessura, a, c.x + l - espessura / 2, cy, z * 0.6, m.plastico);
      borda(l * 1.02, espessura * 0.6, cx, -(c.y + espessura * 0.3), z, m.metal);
      borda(l * 1.02, espessura * 0.6, cx, -(c.y + a - espessura * 0.3), z, m.metal);
      const alavanca = fab.cilindro(0.7, a * 1.08, m.metal, 12);
      alavanca.rotation.set(Math.PI / 2, 0, 0);
      adicionar(alavanca, c.x - 1.6, cy, z * 0.4);
      break;
    }
    case 'ventoinha': {
      const moldura = fab.caixa(l, a, z * 0.3, m.plastico);
      adicionar(moldura, cx, cy, z * 0.15);
      const cubo = fab.cilindro(menor * 0.18, z, m.plastico, 24);
      adicionar(cubo, cx, cy, z / 2);
      break;
    }
    case 'transformador': {
      const nucleo = fab.caixa(l, a, z, fab.cor('#7b7f86', 0.7, 0.5));
      adicionar(nucleo, cx, cy, z / 2);
      const bobina = fab.caixa(horizontal ? l * 0.56 : l * 1.06, horizontal ? a * 1.06 : a * 0.56, z * 0.86, fab.cor('#e2c04a', 0, 0.5));
      adicionar(bobina, cx, cy, (z * 0.86) / 2 + z * 0.07);
      rotuloTopo(c.rotulo, '#3a3010', z, 0.4);
      break;
    }
    case 'camera': {
      const base = fab.caixa(l, a, z * 0.3, m.plastico);
      adicionar(base, cx, cy, z * 0.15);
      const cano = fab.cilindro(menor * 0.38, z * 0.7, m.plastico, 32);
      adicionar(cano, cx, cy, z * 0.3 + z * 0.35);
      const lente = fab.cilindro(menor * 0.25, 0.1, m.vidro, 32);
      adicionar(lente, cx, cy, z + 0.05);
      const reflexo = fab.cilindro(menor * 0.08, 0.12, fab.guardar(new THREE.MeshStandardMaterial({ color: '#2a5bd8', emissive: '#1b3a8a', emissiveIntensity: 0.6, roughness: 0.1 })), 16);
      adicionar(reflexo, cx - menor * 0.06, cy + menor * 0.06, z + 0.08);
      break;
    }
    case 'tela': {
      const moldura = fab.caixa(l, a, z * 0.5, m.plastico);
      adicionar(moldura, cx, cy, z * 0.25);
      const vidro = fab.caixa(l * 0.98, a * 0.96, z * 0.5, m.vidro);
      adicionar(vidro, cx, cy, z * 0.75);
      break;
    }
    case 'chave': {
      const corpo = fab.caixa(l, a, z * 0.7, m.metal);
      adicionar(corpo, cx, cy, z * 0.35);
      const alavanca = fab.caixa(horizontal ? l * 0.3 : l * 0.5, horizontal ? a * 0.5 : a * 0.3, z * 0.3, m.plastico);
      adicionar(alavanca, cx, cy, z * 0.85);
      break;
    }
    case 'transdutor': {
      const lata = fab.cilindro(menor / 2, z, [m.metal, fab.guardar(new THREE.MeshStandardMaterial({ map: fab.textura('malha', malhaCanvas), metalness: 0.6, roughness: 0.5 })), m.metal], 48);
      adicionar(lata, cx, cy, z / 2);
      if (c.rotulo) {
        const r = fab.rotulo(c.rotulo, '#111111', menor * 0.3, menor * 0.3);
        adicionar(r, cx + menor * 0.32, cy - menor * 0.32, z + 0.02);
      }
      break;
    }
    case 'submodulo': {
      const cor = c.cor ?? '#1c2533';
      const topo = fab.guardar(new THREE.MeshStandardMaterial({ map: fab.textura(`sub:${cor}:${l}:${a}`, () => submoduloCanvas(cor, fab.acabamento, l, a)), roughness: 0.42 }));
      const placa = fab.caixa(l, a, z, [m.fr4, m.fr4, m.fr4, m.fr4, topo, m.fr4]);
      adicionar(placa, cx, cy, z / 2);
      if (c.rotulo) rotuloTopo(c.rotulo, '#e8e8e8', z, 0.5);
      break;
    }
    case 'fpc': {
      const tira = fab.caixa(l, a, Math.max(0.15, z), c.cor ? fab.cor(c.cor, 0.1, 0.5) : m.fita);
      adicionar(tira, cx, cy, Math.max(0.15, z) / 2);
      break;
    }
    case 'cabo': {
      const n = 6;
      const r = Math.min(menor / (n + 1), z / 2);
      for (let i = 0; i < n; i++) {
        const fio = fab.cilindro(r, maior, m.borracha, 14);
        fio.rotation.set(horizontal ? 0 : Math.PI / 2, horizontal ? Math.PI / 2 : 0, 0);
        const desloc = -menor / 2 + r + (i * (menor - 2 * r)) / (n - 1);
        adicionar(fio, horizontal ? cx : cx + desloc, horizontal ? cy + desloc : cy, r + (i % 2) * r * 0.8);
      }
      break;
    }
    case 'antena': {
      const antena = p.antenas.find((x) => x.area.x === c.x && x.area.y === c.y);
      if (!antena || !antena.elevada) break;
      const pxmm = 24;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(l * pxmm);
      canvas.height = Math.round(a * pxmm);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(pxmm, pxmm);
        ctx.translate(-c.x, -c.y);
        ctx.strokeStyle = misturar('#1c2533', COR_COBRE, 0.32);
        ctx.lineWidth = antena.largura;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        antena.pontos.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
      }
      const t = fab.guardar(new THREE.CanvasTexture(canvas));
      t.colorSpace = THREE.SRGBColorSpace;
      const plano = new THREE.Mesh(fab.guardar(new THREE.PlaneGeometry(l, a)), fab.guardar(new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.4, depthWrite: false })));
      adicionar(plano, cx, cy, antena.elevada + 0.015);
      break;
    }
    case 'pads':
    case 'texto':
      break;
  }
  if (COM_FILETE.has(f.modelo)) {
    const tht = f.pads.filter((pd) => pd.furo > 0);
    const primeiro = tht[0];
    if (primeiro) {
      const raio = Math.min(primeiro.l, primeiro.a) * 0.46;
      const pino = Math.max(0.22, primeiro.furo * 0.42);
      const perfil = [new THREE.Vector2(raio, 0), new THREE.Vector2(raio * 0.84, 0.05), new THREE.Vector2(raio * 0.62, 0.16), new THREE.Vector2(pino * 1.45, 0.38), new THREE.Vector2(pino * 1.12, 0.62), new THREE.Vector2(pino, 0.7)];
      const geo = new THREE.LatheGeometry(perfil, 18);
      geo.rotateX(Math.PI / 2);
      const filetes = fab.instancias(geo, m.estanho, tht.map((pd) => [pd.x, -pd.y, 0] as const));
      filetes.castShadow = false;
      filetes.userData.filete = true;
      g.add(filetes);
    }
  }
  g.userData = { fp: f.indice, parte: f.parte, altura: z };
  return g;
};

const COM_FILETE: ReadonlySet<Footprint['modelo']> = new Set(['resistor-tht', 'diodo-tht', 'led-tht', 'eletrolitico', 'to92', 'to220', 'ldr', 'barra', 'femea', 'borne', 'trimpot', 'cristal', 'transdutor', 'caixa', 'dip', 'chave', 'transformador']);
