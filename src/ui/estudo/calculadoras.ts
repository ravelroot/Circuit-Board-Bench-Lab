import { astavel555, autonomia, cargaNoTempo, CORES, circuitoRc, codigoDoCapacitor, dadosDaCor, divisorDeTensao, faixasDoValor, formatarNumero, formatarSI, leiDeOhm, lerNumero, lerValorResistor, resistorDoLed, valorDasFaixas, type CorFaixa } from '../../app/calculos';
import type { Calculadora } from '../../dados/tipos';
import { idiomaAtual, ui, type ChaveTexto } from '../../i18n/textos';
import { h, s, trocar } from '../dom';

type Unidades = readonly (readonly [string, number])[];

const U_TENSAO: Unidades = [['V', 1], ['mV', 1e-3]];
const U_CORRENTE: Unidades = [['mA', 1e-3], ['A', 1], ['µA', 1e-6]];
const U_RESISTENCIA: Unidades = [['Ω', 1], ['kΩ', 1e3], ['MΩ', 1e6]];
const U_CAPACITANCIA: Unidades = [['µF', 1e-6], ['nF', 1e-9], ['pF', 1e-12], ['mF', 1e-3]];

interface Campo {
  readonly el: HTMLElement;
  readonly valor: () => number;
  readonly definir: (v: number | null) => void;
  readonly bloquear: (b: boolean) => void;
}

let sequencia = 0;

const campo = (rotulo: string, unidades: Unidades, inicial: string, aoMudar: () => void, unidade = 0): Campo => {
  const id = `calc-campo-${++sequencia}`;
  const entrada = h('input', { id, class: 'calc-entrada mono', type: 'text', inputmode: 'decimal', autocomplete: 'off', spellcheck: 'false', value: inicial, oninput: () => aoMudar() });
  const seletor =
    unidades.length > 1
      ? h('select', { class: 'calc-unidade mono', 'aria-label': `${rotulo} · ${ui('unidade')}`, onchange: () => aoMudar() }, ...unidades.map(([nome], i) => h('option', { value: String(i), selected: i === unidade }, nome)))
      : null;
  const fixa = unidades.length === 1 ? h('span', { class: 'calc-unidade fixa mono' }, unidades[0]![0]) : null;
  const fator = (): number => unidades[seletor ? Number(seletor.value) : 0]![1];
  const el = h('div', { class: 'calc-campo' }, h('label', { for: id }, rotulo), h('div', { class: 'calc-linha' }, entrada, seletor ?? fixa));
  return {
    el,
    valor: () => lerNumero(entrada.value) * fator(),
    definir: (v) => {
      entrada.value = v === null || !Number.isFinite(v) ? '' : formatarNumero(v / fator(), idiomaAtual(), 4);
    },
    bloquear: (b) => {
      entrada.readOnly = b;
      el.classList.toggle('calculado', b);
    },
  };
};

const escolha = (rotulo: string, opcoes: readonly (readonly [string, string])[], inicial: string, aoMudar: (v: string) => void): HTMLElement => {
  const id = `calc-escolha-${++sequencia}`;
  const sel = h('select', { id, class: 'calc-escolha', onchange: () => aoMudar(sel.value) }, ...opcoes.map(([v, nome]) => h('option', { value: v, selected: v === inicial }, nome)));
  return h('div', { class: 'calc-campo' }, h('label', { for: id }, rotulo), sel);
};

const saida = (): { el: HTMLElement; mostrar: (linhas: readonly (readonly [string, string])[], destaque?: string) => void; erro: (texto?: string) => void } => {
  const el = h('div', { class: 'calc-resultado', role: 'status', 'aria-live': 'polite' });
  return {
    el,
    mostrar: (linhas, destaque) => {
      el.classList.remove('vazio');
      trocar(
        el,
        destaque ? h('p', { class: 'calc-destaque mono' }, destaque) : null,
        h('dl', { class: 'calc-dados' }, ...linhas.flatMap(([k, v]) => [h('dt', {}, k), h('dd', { class: 'mono' }, v)])),
      );
      el.animate?.([{ opacity: 0.55, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' });
    },
    erro: (texto) => {
      el.classList.add('vazio');
      trocar(el, h('p', { class: 'calc-vazio' }, texto ?? ui('valorInvalido')));
    },
  };
};

const si = (v: number, u: string): string => formatarSI(v, u, idiomaAtual());
const num = (v: number, casas = 3): string => formatarNumero(v, idiomaAtual(), casas);
const pct = (v: number): string => `${num(v * 100, 3)} %`;

const NOME_COR: Record<CorFaixa, ChaveTexto> = {
  preto: 'corPreto',
  marrom: 'corMarrom',
  vermelho: 'corVermelho',
  laranja: 'corLaranja',
  amarelo: 'corAmarelo',
  verde: 'corVerde',
  azul: 'corAzul',
  violeta: 'corVioleta',
  cinza: 'corCinza',
  branco: 'corBranco',
  dourado: 'corDourado',
  prateado: 'corPrateado',
};

export const desenharResistor = (faixas: readonly CorFaixa[]): SVGSVGElement => {
  const svg = s('svg', { class: 'calc-resistor', viewBox: '0 0 320 90', 'aria-hidden': 'true' });
  svg.append(
    s('path', { class: 'calc-resistor-perna', d: 'M0 45 H60 M260 45 H320' }),
    s('path', { class: 'calc-resistor-corpo', d: 'M60 45 C60 22 70 18 88 18 H100 C110 18 112 24 124 24 H196 C208 24 210 18 220 18 H232 C250 18 260 22 260 45 C260 68 250 72 232 72 H220 C210 72 208 66 196 66 H124 C112 66 110 72 100 72 H88 C70 72 60 68 60 45 Z' }),
  );
  const posicoes = faixas.length === 5 ? [84, 110, 136, 162, 226] : [88, 118, 148, 226];
  faixas.forEach((f, i) => {
    const x = posicoes[i] ?? 0;
    const alto = x < 100 || x > 220 ? 54 : 42;
    svg.append(s('rect', { x: x - 6, y: 45 - alto / 2, width: 12, height: alto, rx: 1.5, fill: dadosDaCor(f).hex, class: `calc-faixa cor-${f}` }));
  });
  return svg;
};

const ohm = (): HTMLElement => {
  let alvo: 'tensao' | 'corrente' | 'resistencia' = 'resistencia';
  const atualizar = (): void => {
    const res = leiDeOhm({
      tensao: alvo === 'tensao' ? undefined : v.valor(),
      corrente: alvo === 'corrente' ? undefined : i.valor(),
      resistencia: alvo === 'resistencia' ? undefined : r.valor(),
    });
    for (const [nome, c] of [['tensao', v], ['corrente', i], ['resistencia', r]] as const) c.bloquear(nome === alvo);
    if (!res) {
      ({ tensao: v, corrente: i, resistencia: r })[alvo].definir(null);
      out.erro();
      return;
    }
    ({ tensao: v, corrente: i, resistencia: r })[alvo].definir(res[alvo]);
    const destaque = alvo === 'tensao' ? si(res.tensao, 'V') : alvo === 'corrente' ? si(res.corrente, 'A') : si(res.resistencia, 'Ω');
    out.mostrar([[ui('calcPotencia'), si(res.potencia, 'W')], [ui('calcTensao'), si(res.tensao, 'V')], [ui('calcCorrente'), si(res.corrente, 'A')], [ui('calcResistencia'), si(res.resistencia, 'Ω')]], destaque);
  };
  const v = campo(ui('calcTensao'), U_TENSAO, '5', atualizar);
  const i = campo(ui('calcCorrente'), U_CORRENTE, '20', atualizar);
  const r = campo(ui('calcResistencia'), U_RESISTENCIA, '', atualizar);
  const out = saida();
  const modo = escolha(ui('calcular'), [['resistencia', ui('calcResistencia')], ['corrente', ui('calcCorrente')], ['tensao', ui('calcTensao')]], alvo, (x) => {
    alvo = x as typeof alvo;
    atualizar();
  });
  atualizar();
  return h('div', { class: 'calc-corpo' }, h('div', { class: 'calc-campos' }, modo, v.el, i.el, r.el), out.el);
};

const potencia = (): HTMLElement => {
  const atualizar = (): void => {
    const res = leiDeOhm({ tensao: v.valor(), resistencia: r.valor() });
    if (!res) return out.erro();
    const sugerida = [0.125, 0.25, 0.5, 1, 2, 5, 10].find((p) => p >= res.potencia * 2);
    out.mostrar(
      [[ui('calcCorrente'), si(res.corrente, 'A')], [ui('calcPotencia'), si(res.potencia, 'W')], ['×2', sugerida ? ui('calcPotenciaSugerida', { p: si(sugerida, 'W') }) : '> 10 W']],
      si(res.potencia, 'W'),
    );
  };
  const v = campo(ui('calcTensao'), U_TENSAO, '12', atualizar);
  const r = campo(ui('calcResistencia'), U_RESISTENCIA, '220', atualizar);
  const out = saida();
  atualizar();
  return h('div', { class: 'calc-corpo' }, h('div', { class: 'calc-campos' }, v.el, r.el), out.el);
};

const LEDS: readonly (readonly [string, ChaveTexto, number, string])[] = [
  ['vermelho', 'corVermelho', 2, '#ff3b30'],
  ['amarelo', 'corAmarelo', 2.1, '#ffcc00'],
  ['verde', 'corVerde', 2.2, '#34c759'],
  ['azul', 'corAzul', 3.1, '#2f7bff'],
  ['branco', 'corBranco', 3.1, '#f4f4f0'],
];

const led = (): HTMLElement => {
  const amostra = h('span', { class: 'calc-led', 'aria-hidden': 'true' });
  const desenho = h('div', { class: 'calc-desenho' });
  const atualizar = (): void => {
    const res = resistorDoLed(f.valor(), vl.valor(), i.valor());
    if (!res) {
      trocar(desenho);
      return out.erro();
    }
    const faixas = faixasDoValor(res.comercial, 4, 5);
    trocar(desenho, faixas ? desenharResistor(faixas) : null);
    out.mostrar(
      [[ui('calcIdeal'), si(res.ideal, 'Ω')], [ui('calcCorrenteReal'), si(res.corrente, 'A')], [ui('calcPotencia'), si(res.potencia, 'W')], ['', ui('calcPotenciaSugerida', { p: si(res.potenciaSugerida, 'W') })]],
      `${ui('calcComercial')}: ${si(res.comercial, 'Ω')}`,
    );
  };
  const f = campo(ui('calcFonte'), U_TENSAO, '5', atualizar);
  const vl = campo(ui('calcTensaoLed'), U_TENSAO, '2', atualizar);
  const i = campo(ui('calcCorrenteLed'), U_CORRENTE, '15', atualizar);
  const cor = escolha(ui('calcCorLed'), [...LEDS.map(([id, chave]) => [id, ui(chave)] as const), ['outra', ui('calcOutra')]], 'vermelho', (x) => {
    const achado = LEDS.find(([id]) => id === x);
    if (achado) {
      vl.definir(achado[2]);
      amostra.style.setProperty('--led', achado[3]);
    }
    atualizar();
  });
  amostra.style.setProperty('--led', LEDS[0]![3]);
  const out = saida();
  atualizar();
  return h('div', { class: 'calc-corpo' }, h('div', { class: 'calc-campos' }, h('div', { class: 'calc-com-amostra' }, cor, amostra), f.el, vl.el, i.el), h('div', { class: 'calc-lado' }, out.el, desenho));
};

const divisor = (): HTMLElement => {
  const barra = h('div', { class: 'calc-barra', 'aria-hidden': 'true' }, h('span', {}));
  const atualizar = (): void => {
    const res = divisorDeTensao(vin.valor(), r1.valor(), r2.valor());
    if (!res) return out.erro();
    barra.style.setProperty('--fracao', String(res.razao));
    out.mostrar([[ui('calcRazao'), pct(res.razao)], [ui('calcCorrente'), si(res.corrente, 'A')], ['P · R1', si(res.potenciaR1, 'W')], ['P · R2', si(res.potenciaR2, 'W')]], `${ui('calcSaida')}: ${si(res.saida, 'V')}`);
  };
  const vin = campo(ui('calcEntrada'), U_TENSAO, '5', atualizar);
  const r1 = campo('R1', U_RESISTENCIA, '10', atualizar, 1);
  const r2 = campo('R2', U_RESISTENCIA, '20', atualizar, 1);
  const out = saida();
  atualizar();
  return h('div', { class: 'calc-corpo' }, h('div', { class: 'calc-campos' }, vin.el, r1.el, r2.el), h('div', { class: 'calc-lado' }, out.el, barra));
};

const cores = (): HTMLElement => {
  let quantidade: 4 | 5 = 4;
  let faixas: CorFaixa[] = ['amarelo', 'violeta', 'vermelho', 'dourado'];
  const desenho = h('div', { class: 'calc-desenho grande' });
  const seletores = h('div', { class: 'calc-faixas' });
  const out = saida();
  const digitado = h('input', { class: 'calc-entrada mono', type: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: '4k7', 'aria-label': ui('calcValorDigitado') });
  const opcoesDa = (i: number): readonly CorFaixa[] => {
    if (i === quantidade - 1) return CORES.filter((c) => c.tolerancia !== null).map((c) => c.id);
    if (i === quantidade - 2) return CORES.map((c) => c.id);
    return CORES.filter((c) => c.digito !== null).map((c) => c.id);
  };
  const desenhar = (): void => {
    trocar(desenho, desenharResistor(faixas));
    trocar(
      seletores,
      ...faixas.map((f, i) => {
        const id = `calc-faixa-${i}-${++sequencia}`;
        const sel = h(
          'select',
          {
            id,
            class: `calc-faixa-sel cor-${f}`,
            onchange: () => {
              faixas = faixas.map((x, j) => (j === i ? (sel.value as CorFaixa) : x));
              digitado.value = '';
              desenhar();
            },
          },
          ...opcoesDa(i).map((c) => h('option', { value: c, selected: c === f }, ui(NOME_COR[c]))),
        );
        sel.style.setProperty('--cor', dadosDaCor(f).hex);
        return h('div', { class: 'calc-campo' }, h('label', { for: id }, ui('calcFaixa', { n: i + 1 })), sel);
      }),
    );
    const valor = valorDasFaixas(faixas);
    if (!valor) return out.erro();
    out.mostrar([[ui('calcTolerancia'), `± ${num(valor.tolerancia)} %`], ['min · max', `${si(valor.ohms * (1 - valor.tolerancia / 100), 'Ω')} · ${si(valor.ohms * (1 + valor.tolerancia / 100), 'Ω')}`]], si(valor.ohms, 'Ω'));
  };
  const trocarQuantidade = (n: 4 | 5): void => {
    const atual = valorDasFaixas(faixas);
    quantidade = n;
    faixas = (atual && faixasDoValor(atual.ohms, n, n === 5 ? 1 : 5)) ?? (n === 5 ? ['amarelo', 'violeta', 'preto', 'marrom', 'marrom'] : ['amarelo', 'violeta', 'vermelho', 'dourado']);
    desenhar();
  };
  digitado.addEventListener('input', () => {
    const ohms = lerValorResistor(digitado.value);
    const tolerancia = dadosDaCor(faixas[faixas.length - 1]!).tolerancia ?? 5;
    const novas = ohms ? faixasDoValor(ohms, quantidade, tolerancia) : null;
    if (novas) {
      faixas = novas;
      desenhar();
    } else if (digitado.value.trim()) {
      out.erro(ui('calcSemFaixas', { n: quantidade }));
    }
  });
  const modo = escolha(ui('calcular'), [['4', ui('calcQuatro')], ['5', ui('calcCinco')]], '4', (x) => trocarQuantidade(x === '5' ? 5 : 4));
  desenhar();
  return h('div', { class: 'calc-corpo coluna' }, desenho, h('div', { class: 'calc-campos largos' }, modo, seletores, h('div', { class: 'calc-campo' }, h('label', {}, ui('calcValorDigitado')), digitado)), out.el);
};

const curva = (): SVGSVGElement => {
  const pontos = Array.from({ length: 61 }, (_, i) => {
    const x = i / 60;
    return `${(20 + x * 280).toFixed(1)},${(90 - cargaNoTempo(x * 5) * 70).toFixed(1)}`;
  }).join(' ');
  const marcas = [1, 2, 3, 4, 5].map((n) => s('g', {}, s('line', { x1: 20 + (n / 5) * 280, x2: 20 + (n / 5) * 280, y1: 92, y2: 18, class: 'calc-grade' }), s('text', { x: 20 + (n / 5) * 280, y: 104, 'text-anchor': 'middle', class: 'calc-eixo' }, `${n}τ`)));
  return s(
    'svg',
    { class: 'calc-grafico', viewBox: '0 0 310 110', role: 'img', 'aria-label': ui('calcCarga') },
    ...marcas,
    s('line', { x1: 20, x2: 300, y1: 90 - 0.632 * 70, y2: 90 - 0.632 * 70, class: 'calc-guia' }),
    s('text', { x: 24, y: 90 - 0.632 * 70 - 4, class: 'calc-eixo' }, '63 %'),
    s('polyline', { points: pontos, class: 'calc-curva' }),
  );
};

const rc = (): HTMLElement => {
  const atualizar = (): void => {
    const res = circuitoRc(r.valor(), c.valor());
    if (!res) return out.erro();
    out.mostrar([[ui('calcCincoTau'), si(res.cincoTau, 's')], [ui('calcCorte'), si(res.corte, 'Hz')]], `τ = ${si(res.tau, 's')}`);
  };
  const r = campo(ui('calcResistencia'), U_RESISTENCIA, '10', atualizar, 1);
  const c = campo(ui('calcCapacitancia'), U_CAPACITANCIA, '100', atualizar);
  const out = saida();
  atualizar();
  return h('div', { class: 'calc-corpo' }, h('div', { class: 'calc-campos' }, r.el, c.el), h('div', { class: 'calc-lado' }, out.el, curva()));
};

const onda = (ciclo: number): SVGSVGElement => {
  const alto = 20 + 280 * 0.5 * ciclo;
  const meio = 20 + 280 * 0.5;
  const fim = meio + 280 * 0.5 * ciclo;
  return s(
    'svg',
    { class: 'calc-grafico', viewBox: '0 0 310 80', role: 'img', 'aria-label': ui('calcOnda') },
    s('polyline', { class: 'calc-curva', points: `20,60 20,20 ${alto},20 ${alto},60 ${meio},60 ${meio},20 ${fim},20 ${fim},60 300,60` }),
    s('text', { x: (20 + alto) / 2, y: 14, 'text-anchor': 'middle', class: 'calc-eixo' }, pct(ciclo)),
  );
};

const ne555 = (): HTMLElement => {
  const grafico = h('div', { class: 'calc-desenho' });
  const atualizar = (): void => {
    const res = astavel555(r1.valor(), r2.valor(), c.valor());
    if (!res) {
      trocar(grafico);
      return out.erro();
    }
    trocar(grafico, onda(res.ciclo));
    out.mostrar([[ui('calcPeriodo'), si(res.periodo, 's')], [ui('calcAlto'), si(res.alto, 's')], [ui('calcBaixo'), si(res.baixo, 's')], [ui('calcCiclo'), pct(res.ciclo)]], si(res.frequencia, 'Hz'));
  };
  const r1 = campo('R1', U_RESISTENCIA, '1', atualizar, 1);
  const r2 = campo('R2', U_RESISTENCIA, '47', atualizar, 1);
  const c = campo('C', U_CAPACITANCIA, '10', atualizar);
  const out = saida();
  atualizar();
  return h('div', { class: 'calc-corpo' }, h('div', { class: 'calc-campos' }, r1.el, r2.el, c.el), h('div', { class: 'calc-lado' }, out.el, grafico));
};

const capacitor = (): HTMLElement => {
  const id = `calc-codigo-${++sequencia}`;
  const atualizar = (): void => {
    const f = codigoDoCapacitor(entrada.value);
    if (f === null) return out.erro(ui('calcCodigoInvalido'));
    out.mostrar([['pF', num(f / 1e-12, 4)], ['nF', num(f / 1e-9, 4)], ['µF', num(f / 1e-6, 4)]], si(f, 'F'));
  };
  const entrada = h('input', { id, class: 'calc-entrada mono grande', type: 'text', autocomplete: 'off', spellcheck: 'false', value: '104', maxlength: 5, oninput: atualizar });
  const out = saida();
  atualizar();
  return h('div', { class: 'calc-corpo' }, h('div', { class: 'calc-campos' }, h('div', { class: 'calc-campo' }, h('label', { for: id }, ui('calcCodigo')), entrada)), out.el);
};

const bateria = (): HTMLElement => {
  const atualizar = (): void => {
    const horas = autonomia(cap.valor(), consumo.valor(), aproveitamento.valor() / 100);
    if (horas === null) return out.erro();
    out.mostrar([[ui('calcAutonomia'), `${num(horas)} h`], ['', ui('calcDias', { n: num(horas / 24, 2) })]], `${num(horas)} h`);
  };
  const cap = campo(ui('calcCapacidade'), [['mAh', 1]], '2500', atualizar);
  const consumo = campo(ui('calcConsumo'), [['mA', 1]], '80', atualizar);
  const aproveitamento = campo(ui('calcAproveitamento'), [['%', 1]], '80', atualizar);
  const out = saida();
  atualizar();
  return h('div', { class: 'calc-corpo' }, h('div', { class: 'calc-campos' }, cap.el, consumo.el, aproveitamento.el), out.el);
};

const MONTADORES: Record<Calculadora, () => HTMLElement> = { ohm, potencia, led, divisor, cores, rc, ne555, capacitor, bateria };

export const montarCalculadora = (id: Calculadora): HTMLElement => MONTADORES[id]();
