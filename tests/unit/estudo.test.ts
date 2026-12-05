import { describe, expect, it } from 'vitest';
import { astavel555, autonomia, circuitoRc, codigoDoCapacitor, comercialAcima, comercialProximo, divisorDeTensao, E12, E24, faixasDoValor, formatarSI, leiDeOhm, lerNumero, lerValorResistor, r2DoDivisor, resistorDoLed, valorDasFaixas } from '../../src/app/calculos';
import { alternarEtapa, etapaFeita, progressoDoModulo, progressoGeral, proximaEtapa, rotaDaEtapa } from '../../src/app/estudo';
import { caminho, lerRota } from '../../src/app/rotas';
import { missaoPorId } from '../../src/dados/bancada3d';
import { CALCULADORAS, calculadoraPorId } from '../../src/dados/estudo/calculadoras';
import { FICHAS, fichaPorId } from '../../src/dados/estudo/componentes';
import { GLOSSARIO, termoPorId } from '../../src/dados/estudo/glossario';
import { placaDeEstudo } from '../../src/dados/estudo/placas';
import { ETAPAS, TRILHA, moduloPorId } from '../../src/dados/estudo/trilha';
import { labPorId } from '../../src/dados/laboratorios';
import { placaPorId } from '../../src/dados/placas';
import type { Texto } from '../../src/dados/tipos';
import { projetoDe } from '../../src/pcb/gerador';

const bilingue = (t: Texto | string): boolean => (typeof t === 'string' ? t.trim().length > 0 : t.pt.trim().length > 0 && t.en.trim().length > 0 && t.pt !== '' && t.en !== '');

const perto = (a: number | null | undefined, b: number, tolerancia = 1e-6): void => {
  expect(a).not.toBeNull();
  expect(Math.abs((a ?? Number.NaN) - b)).toBeLessThanOrEqual(tolerancia * Math.max(1, Math.abs(b)));
};

describe('calculadoras', () => {
  it('acha valores comerciais da série E24', () => {
    expect(comercialAcima(200)).toBe(200);
    expect(comercialAcima(205)).toBe(220);
    expect(comercialAcima(200, E12)).toBe(220);
    expect(comercialAcima(4500)).toBe(4700);
    expect(comercialAcima(9.5)).toBe(10);
    expect(comercialProximo(1950)).toBe(2000);
    expect(comercialAcima(-1)).toBeNull();
    expect(E24).toHaveLength(24);
  });

  it('formata com prefixos e vírgula em português', () => {
    expect(formatarSI(4700, 'Ω', 'pt')).toBe('4,7 kΩ');
    expect(formatarSI(4700, 'Ω', 'en')).toBe('4.7 kΩ');
    expect(formatarSI(0.015, 'A', 'pt')).toBe('15 mA');
    expect(formatarSI(1e-7, 'F', 'en')).toBe('100 nF');
    expect(formatarSI(0, 'V', 'pt')).toBe('0 V');
    expect(lerNumero('4,7')).toBe(4.7);
    expect(lerNumero('abc')).toBeNaN();
  });

  it('resolve a lei de Ohm com quaisquer dois valores', () => {
    perto(leiDeOhm({ tensao: 5, corrente: 0.02 })?.resistencia, 250);
    perto(leiDeOhm({ tensao: 12, resistencia: 1000 })?.corrente, 0.012);
    perto(leiDeOhm({ corrente: 0.5, resistencia: 10 })?.tensao, 5);
    perto(leiDeOhm({ tensao: 5, resistencia: 10 })?.potencia, 2.5);
    expect(leiDeOhm({ tensao: 5 })).toBeNull();
    expect(leiDeOhm({ tensao: 5, corrente: 0 })).toBeNull();
  });

  it('calcula o resistor de um LED', () => {
    const r = resistorDoLed(5, 2, 0.015);
    perto(r?.ideal, 200);
    expect(r?.comercial).toBe(220);
    perto(r?.corrente, 3 / 220);
    expect(r?.potenciaSugerida).toBe(0.125);
    expect(resistorDoLed(3, 3.1, 0.01)).toBeNull();
  });

  it('calcula divisor, RC, NE555, código de capacitor e autonomia', () => {
    perto(divisorDeTensao(5, 10000, 20000)?.saida, 10 / 3);
    perto(r2DoDivisor(5, 3.3, 10000), 19411.7647, 1e-6);
    perto(circuitoRc(10000, 100e-6)?.tau, 1);
    perto(circuitoRc(1000, 1e-6)?.corte, 159.1549, 1e-5);
    const n = astavel555(1000, 47000, 10e-6);
    perto(n?.frequencia, 1 / (Math.LN2 * 95000 * 10e-6));
    perto(n?.ciclo, 48 / 95);
    perto(codigoDoCapacitor('104'), 100e-9);
    perto(codigoDoCapacitor('4R7'), 4.7e-12);
    perto(codigoDoCapacitor('229'), 2.2e-12);
    expect(codigoDoCapacitor('1x4')).toBeNull();
    perto(autonomia(2500, 80, 0.8), 25);
    expect(autonomia(2500, 80, 1.5)).toBeNull();
  });

  it('converte entre faixas de cor e valor', () => {
    expect(faixasDoValor(220)).toEqual(['vermelho', 'vermelho', 'marrom', 'dourado']);
    expect(faixasDoValor(4.7)).toEqual(['amarelo', 'violeta', 'dourado', 'dourado']);
    expect(faixasDoValor(4700, 5, 1)).toEqual(['amarelo', 'violeta', 'preto', 'marrom', 'marrom']);
    expect(faixasDoValor(4711)).toBeNull();
    expect(valorDasFaixas(['marrom', 'preto', 'laranja', 'dourado'])).toEqual({ ohms: 10000, tolerancia: 5 });
    expect(valorDasFaixas(['dourado', 'preto', 'laranja', 'dourado'])).toBeNull();
    for (const base of E24) {
      for (const decada of [1, 10, 100, 1e3, 1e4, 1e5, 1e6]) {
        const ohms = Number((base * decada).toPrecision(6));
        const faixas = faixasDoValor(ohms);
        expect(faixas, String(ohms)).not.toBeNull();
        expect(valorDasFaixas(faixas!)?.ohms).toBe(ohms);
      }
    }
  });

  it('lê os rótulos de resistores das placas', () => {
    expect(lerValorResistor('4K7')).toBe(4700);
    expect(lerValorResistor('1K2')).toBe(1200);
    expect(lerValorResistor('10R')).toBe(10);
    expect(lerValorResistor('47K')).toBe(47000);
    expect(lerValorResistor('1M')).toBe(1e6);
    expect(lerValorResistor('220')).toBe(220);
    expect(lerValorResistor('abc')).toBeNull();
    expect(lerValorResistor(undefined)).toBeNull();
  });
});

describe('conteúdo de estudo', () => {
  it('as fichas são completas, bilíngues e apontam para o que existe', () => {
    expect(FICHAS.length).toBeGreaterThanOrEqual(14);
    expect(new Set(FICHAS.map((f) => f.id)).size).toBe(FICHAS.length);
    for (const f of FICHAS) {
      expect(fichaPorId(f.id)).toBe(f);
      expect(bilingue(f.nome) && bilingue(f.resumo) && bilingue(f.teste), f.id).toBe(true);
      expect(f.funcionamento.length, f.id).toBeGreaterThanOrEqual(3);
      expect(f.valores.length, f.id).toBeGreaterThanOrEqual(3);
      expect(f.cuidados.length, f.id).toBeGreaterThanOrEqual(3);
      expect(f.terminais.length, f.id).toBeGreaterThanOrEqual(1);
      for (const p of [...f.funcionamento, ...f.cuidados]) expect(bilingue(p), f.id).toBe(true);
      if (f.formula) expect(bilingue(f.formula.expressao) && bilingue(f.formula.legenda), f.id).toBe(true);
      for (const p of f.placas) expect(placaPorId(p), `${f.id} → ${p}`).toBeDefined();
      for (const t of f.termos) expect(termoPorId(t), `${f.id} → ${t}`).toBeDefined();
      if (f.calculadora) expect(calculadoraPorId(f.calculadora), f.id).toBeDefined();
    }
  });

  it('cada ficha gera uma plaquinha 3D com todos os componentes', () => {
    for (const f of FICHAS) {
      const projeto = projetoDe(placaDeEstudo(f));
      expect(projeto.footprints.length, f.id).toBe(f.modelo.componentes.length);
      for (const c of f.modelo.componentes) {
        expect(c.x + c.l, f.id).toBeLessThanOrEqual(f.modelo.largura + 1.5);
        expect(c.y + c.a, f.id).toBeLessThanOrEqual(f.modelo.altura);
      }
    }
  });

  it('o glossário tem termos únicos e ligações válidas', () => {
    expect(GLOSSARIO.length).toBeGreaterThanOrEqual(80);
    expect(new Set(GLOSSARIO.map((g) => g.id)).size).toBe(GLOSSARIO.length);
    for (const g of GLOSSARIO) {
      expect(bilingue(g.termo) && bilingue(g.definicao), g.id).toBe(true);
      for (const v of g.ver) expect(termoPorId(v), `${g.id} → ${v}`).toBeDefined();
      if (g.ficha) expect(fichaPorId(g.ficha), g.id).toBeDefined();
    }
  });

  it('as calculadoras têm textos nas duas línguas', () => {
    expect(new Set(CALCULADORAS.map((c) => c.id)).size).toBe(CALCULADORAS.length);
    for (const c of CALCULADORAS) {
      expect(bilingue(c.titulo) && bilingue(c.resumo) && bilingue(c.dica) && bilingue(c.formula), c.id).toBe(true);
      if (c.ficha) expect(fichaPorId(c.ficha), c.id).toBeDefined();
    }
  });

  it('a trilha aponta para fichas, labs, placas, missões, termos e calculadoras que existem', () => {
    expect(TRILHA.map((m) => m.numero)).toEqual(TRILHA.map((_, i) => i + 1));
    expect(new Set(ETAPAS.map((e) => e.id)).size).toBe(ETAPAS.length);
    for (const m of TRILHA) {
      expect(moduloPorId(m.id)).toBe(m);
      expect(m.aula.length, m.id).toBeGreaterThanOrEqual(3);
      expect(m.conceitos.length, m.id).toBeGreaterThanOrEqual(3);
      for (const e of m.etapas) {
        expect(bilingue(e.titulo), e.id).toBe(true);
        expect(e.minutos, e.id).toBeGreaterThan(0);
        const existe =
          e.tipo === 'ficha' ? fichaPorId(e.alvo) : e.tipo === 'lab' ? labPorId(e.alvo) : e.tipo === 'calculadora' ? calculadoraPorId(e.alvo) : e.tipo === 'missao' ? missaoPorId(e.alvo) : e.tipo === 'glossario' ? termoPorId(e.alvo) : placaPorId(e.alvo);
        expect(existe, `${e.id} → ${e.tipo}:${e.alvo}`).toBeDefined();
      }
    }
  });

  it('toda ficha e toda calculadora aparecem na trilha', () => {
    for (const f of FICHAS) expect(ETAPAS.some((e) => e.tipo === 'ficha' && e.alvo === f.id), f.id).toBe(true);
    for (const c of CALCULADORAS) expect(ETAPAS.some((e) => e.tipo === 'calculadora' && e.alvo === c.id), c.id).toBe(true);
  });
});

describe('progresso de estudo', () => {
  const vazio = { estudo: [] as string[], feitos: [] as string[] };

  it('conta etapas marcadas e labs concluídos', () => {
    const lab = ETAPAS.find((e) => e.tipo === 'lab')!;
    const ficha = ETAPAS.find((e) => e.tipo === 'ficha')!;
    expect(etapaFeita(lab, { ...vazio, feitos: [lab.alvo] })).toBe(true);
    expect(etapaFeita(ficha, { ...vazio, estudo: [ficha.id] })).toBe(true);
    expect(etapaFeita(ficha, vazio)).toBe(false);
    const geral = progressoGeral(TRILHA, { ...vazio, estudo: [ficha.id] });
    expect(geral.feitas).toBe(1);
    expect(geral.total).toBe(ETAPAS.length);
    expect(progressoDoModulo(TRILHA[0]!, vazio).fracao).toBe(0);
  });

  it('sugere a próxima etapa e alterna marcas', () => {
    expect(proximaEtapa(TRILHA, vazio)?.etapa.id).toBe(TRILHA[0]!.etapas[0]!.id);
    expect(proximaEtapa(TRILHA, { estudo: ETAPAS.map((e) => e.id), feitos: [] })).toBeNull();
    expect(alternarEtapa(['a'], 'b')).toEqual(['a', 'b']);
    expect(alternarEtapa(['a', 'b'], 'a')).toEqual(['b']);
  });

  it('toda etapa vira uma rota que o roteador entende', () => {
    const catalogo = {
      placa: (id: string) => placaPorId(id) !== undefined,
      lab: (placa: string, lab: string) => labPorId(lab)?.placa === placa,
      missao: (id: string) => missaoPorId(id) !== undefined,
      modulo: (id: string) => moduloPorId(id) !== undefined,
      ficha: (id: string) => fichaPorId(id) !== undefined,
      termo: (id: string) => termoPorId(id) !== undefined,
      calculadora: (id: string) => calculadoraPorId(id) !== undefined,
      inicial: 'esp32-s3',
    };
    for (const e of ETAPAS) {
      const rota = rotaDaEtapa(e, (lab) => labPorId(lab)?.placa);
      expect(rota.pagina, e.id).not.toBe('catalogo');
      const lida = lerRota(caminho(rota), catalogo);
      expect(lida.pagina, e.id).toBe(rota.pagina);
      expect(lida.extra ?? null, e.id).toBe(rota.extra ?? null);
    }
    expect(lerRota('#/estudo/nao-existe', catalogo)).toEqual({ pagina: 'estudo', placa: null, lab: null, extra: null });
    expect(lerRota('#/glossario/<script>', catalogo).extra).toBeNull();
  });
});
