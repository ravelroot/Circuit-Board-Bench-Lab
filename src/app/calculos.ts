export type Idioma = 'pt' | 'en';

export const E12: readonly number[] = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
export const E24: readonly number[] = [1, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.7, 3, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];

const valido = (v: number): boolean => Number.isFinite(v) && v > 0;

const arredondar = (v: number, casas = 6): number => Number(v.toPrecision(casas));

const decada = (v: number): number => Math.pow(10, Math.floor(Math.log10(v) + 1e-9));

export const comercialAcima = (valor: number, serie: readonly number[] = E24): number | null => {
  if (!valido(valor)) return null;
  const base = decada(valor);
  const relativo = valor / base;
  const achado = serie.find((s) => s >= relativo - 1e-9);
  return arredondar(achado !== undefined ? achado * base : serie[0]! * base * 10);
};

export const comercialProximo = (valor: number, serie: readonly number[] = E24): number | null => {
  if (!valido(valor)) return null;
  const base = decada(valor);
  const candidatos = [...serie.map((s) => s * base), serie[0]! * base * 10, serie[serie.length - 1]! * base / 10];
  return arredondar(candidatos.reduce((melhor, c) => (Math.abs(Math.log(c / valor)) < Math.abs(Math.log(melhor / valor)) ? c : melhor)));
};

const PREFIXOS: readonly (readonly [number, string])[] = [
  [1e9, 'G'],
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'µ'],
  [1e-9, 'n'],
  [1e-12, 'p'],
];

export const formatarNumero = (valor: number, idioma: Idioma, casas = 3): string => {
  if (!Number.isFinite(valor)) return '—';
  const texto = Number(valor.toPrecision(casas)).toString();
  return idioma === 'pt' ? texto.replace('.', ',') : texto;
};

export const formatarSI = (valor: number, unidade: string, idioma: Idioma, casas = 3): string => {
  if (!Number.isFinite(valor)) return '—';
  if (valor === 0) return `0 ${unidade}`;
  const absoluto = Math.abs(valor);
  const [fator, prefixo] = PREFIXOS.find(([f]) => absoluto >= f * 0.9995) ?? PREFIXOS[PREFIXOS.length - 1]!;
  return `${formatarNumero(valor / fator, idioma, casas)} ${prefixo}${unidade}`;
};

export const lerNumero = (texto: string): number => {
  const limpo = texto.trim().replace(/\s/g, '').replace(',', '.');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(limpo)) return Number.NaN;
  return Number(limpo);
};

export interface ResultadoOhm {
  readonly tensao: number;
  readonly corrente: number;
  readonly resistencia: number;
  readonly potencia: number;
}

export const leiDeOhm = (dados: { tensao?: number | undefined; corrente?: number | undefined; resistencia?: number | undefined }): ResultadoOhm | null => {
  const { tensao: v, corrente: i, resistencia: r } = dados;
  const conhecidos = [v, i, r].filter((x) => x !== undefined && valido(x)).length;
  if (conhecidos < 2) return null;
  if (v !== undefined && valido(v) && i !== undefined && valido(i)) return { tensao: v, corrente: i, resistencia: v / i, potencia: v * i };
  if (v !== undefined && valido(v) && r !== undefined && valido(r)) return { tensao: v, corrente: v / r, resistencia: r, potencia: (v * v) / r };
  if (i !== undefined && valido(i) && r !== undefined && valido(r)) return { tensao: i * r, corrente: i, resistencia: r, potencia: i * i * r };
  return null;
};

export interface ResultadoLed {
  readonly ideal: number;
  readonly comercial: number;
  readonly corrente: number;
  readonly potencia: number;
  readonly potenciaSugerida: number;
}

export const resistorDoLed = (fonte: number, tensaoLed: number, corrente: number): ResultadoLed | null => {
  if (!valido(fonte) || !valido(tensaoLed) || !valido(corrente) || fonte <= tensaoLed) return null;
  const ideal = (fonte - tensaoLed) / corrente;
  const comercial = comercialAcima(ideal, E12) ?? ideal;
  const real = (fonte - tensaoLed) / comercial;
  const potencia = real * real * comercial;
  const potenciaSugerida = [0.125, 0.25, 0.5, 1, 2, 5].find((p) => p >= potencia * 2) ?? 10;
  return { ideal, comercial, corrente: real, potencia, potenciaSugerida };
};

export interface ResultadoDivisor {
  readonly saida: number;
  readonly corrente: number;
  readonly razao: number;
  readonly potenciaR1: number;
  readonly potenciaR2: number;
}

export const divisorDeTensao = (entrada: number, r1: number, r2: number): ResultadoDivisor | null => {
  if (!valido(entrada) || !valido(r1) || !valido(r2)) return null;
  const corrente = entrada / (r1 + r2);
  return { saida: entrada * (r2 / (r1 + r2)), corrente, razao: r2 / (r1 + r2), potenciaR1: corrente * corrente * r1, potenciaR2: corrente * corrente * r2 };
};

export const r2DoDivisor = (entrada: number, saida: number, r1: number): number | null => {
  if (!valido(entrada) || !valido(saida) || !valido(r1) || saida >= entrada) return null;
  return (saida * r1) / (entrada - saida);
};

export interface ResultadoRc {
  readonly tau: number;
  readonly cincoTau: number;
  readonly corte: number;
}

export const circuitoRc = (r: number, c: number): ResultadoRc | null => {
  if (!valido(r) || !valido(c)) return null;
  const tau = r * c;
  return { tau, cincoTau: 5 * tau, corte: 1 / (2 * Math.PI * tau) };
};

export const cargaNoTempo = (fracaoDeTau: number): number => 1 - Math.exp(-fracaoDeTau);

export interface Resultado555 {
  readonly frequencia: number;
  readonly periodo: number;
  readonly alto: number;
  readonly baixo: number;
  readonly ciclo: number;
}

export const astavel555 = (r1: number, r2: number, c: number): Resultado555 | null => {
  if (!valido(r1) || !valido(r2) || !valido(c)) return null;
  const alto = Math.LN2 * (r1 + r2) * c;
  const baixo = Math.LN2 * r2 * c;
  const periodo = alto + baixo;
  return { frequencia: 1 / periodo, periodo, alto, baixo, ciclo: alto / periodo };
};

export const codigoDoCapacitor = (codigo: string): number | null => {
  const limpo = codigo.trim().toUpperCase();
  const decimal = /^(\d+)R(\d+)$/.exec(limpo);
  if (decimal) return Number(`${decimal[1]}.${decimal[2]}`) * 1e-12;
  if (!/^\d{3}$/.test(limpo)) return null;
  const digitos = Number(limpo.slice(0, 2));
  const expoente = Number(limpo[2]);
  if (expoente === 7) return null;
  const fator = expoente === 8 ? 0.01 : expoente === 9 ? 0.1 : Math.pow(10, expoente);
  return arredondar(digitos * fator * 1e-12);
};

export const autonomia = (capacidadeMah: number, consumoMa: number, aproveitamento = 0.8): number | null => {
  if (!valido(capacidadeMah) || !valido(consumoMa) || !valido(aproveitamento) || aproveitamento > 1) return null;
  return (capacidadeMah * aproveitamento) / consumoMa;
};

export type CorFaixa = 'preto' | 'marrom' | 'vermelho' | 'laranja' | 'amarelo' | 'verde' | 'azul' | 'violeta' | 'cinza' | 'branco' | 'dourado' | 'prateado';

export interface DadosCor {
  readonly id: CorFaixa;
  readonly hex: string;
  readonly digito: number | null;
  readonly expoente: number;
  readonly tolerancia: number | null;
}

export const CORES: readonly DadosCor[] = [
  { id: 'preto', hex: '#1d1b1a', digito: 0, expoente: 0, tolerancia: null },
  { id: 'marrom', hex: '#7b4a26', digito: 1, expoente: 1, tolerancia: 1 },
  { id: 'vermelho', hex: '#d0352b', digito: 2, expoente: 2, tolerancia: 2 },
  { id: 'laranja', hex: '#ef7b1d', digito: 3, expoente: 3, tolerancia: null },
  { id: 'amarelo', hex: '#f3cc1e', digito: 4, expoente: 4, tolerancia: null },
  { id: 'verde', hex: '#2e9a4f', digito: 5, expoente: 5, tolerancia: 0.5 },
  { id: 'azul', hex: '#2c63c9', digito: 6, expoente: 6, tolerancia: 0.25 },
  { id: 'violeta', hex: '#7b44c2', digito: 7, expoente: 7, tolerancia: 0.1 },
  { id: 'cinza', hex: '#8b8f94', digito: 8, expoente: 8, tolerancia: 0.05 },
  { id: 'branco', hex: '#f4f2ee', digito: 9, expoente: 9, tolerancia: null },
  { id: 'dourado', hex: '#c9a227', digito: null, expoente: -1, tolerancia: 5 },
  { id: 'prateado', hex: '#b9bec4', digito: null, expoente: -2, tolerancia: 10 },
];

const COR = new Map(CORES.map((c) => [c.id, c]));

export const dadosDaCor = (id: CorFaixa): DadosCor => COR.get(id)!;

export const valorDasFaixas = (faixas: readonly CorFaixa[]): { readonly ohms: number; readonly tolerancia: number } | null => {
  if (faixas.length !== 4 && faixas.length !== 5) return null;
  const significativos = faixas.slice(0, faixas.length - 2).map((f) => dadosDaCor(f).digito);
  if (significativos.some((d) => d === null)) return null;
  const multiplicador = dadosDaCor(faixas[faixas.length - 2]!).expoente;
  const tolerancia = dadosDaCor(faixas[faixas.length - 1]!).tolerancia;
  if (tolerancia === null) return null;
  const base = Number(significativos.join(''));
  return { ohms: arredondar(base * Math.pow(10, multiplicador)), tolerancia };
};

export const faixasDoValor = (ohms: number, quantidade: 4 | 5 = 4, tolerancia = 5): CorFaixa[] | null => {
  if (!valido(ohms)) return null;
  const digitos = quantidade - 2;
  const corTolerancia = CORES.find((c) => c.tolerancia === tolerancia);
  if (!corTolerancia) return null;
  for (let expoente = -2; expoente <= 9; expoente++) {
    const mantissa = ohms / Math.pow(10, expoente);
    const inteira = Math.round(mantissa);
    if (Math.abs(mantissa - inteira) > 1e-6 * Math.max(1, mantissa)) continue;
    const texto = String(inteira);
    if (texto.length !== digitos) continue;
    const multiplicador = CORES.find((c) => c.expoente === expoente);
    if (!multiplicador) continue;
    return [...texto.split('').map((d) => CORES.find((c) => c.digito === Number(d))!.id), multiplicador.id, corTolerancia.id];
  }
  return null;
};

export const lerValorResistor = (rotulo: string | undefined): number | null => {
  if (!rotulo) return null;
  const limpo = rotulo.trim().toUpperCase().replace('Ω', '').replace('OHM', '');
  const m = /^(\d+(?:[.,]\d+)?)([RKM])?(\d*)$/.exec(limpo);
  if (!m) return null;
  const inteiro = m[1]!.replace(',', '.');
  const fator = m[2] === 'K' ? 1e3 : m[2] === 'M' ? 1e6 : 1;
  const decimal = m[3] ? Number(`0.${m[3]}`) : 0;
  const valor = (Number(inteiro) + decimal) * fator;
  return valido(valor) ? arredondar(valor) : null;
};
