import { t } from '../base';
import type { Calculadora, Texto } from '../tipos';

export interface InfoCalculadora {
  readonly id: Calculadora;
  readonly titulo: Texto;
  readonly resumo: Texto;
  readonly formula: Texto | string;
  readonly dica: Texto;
  readonly ficha: string | null;
}

export const CALCULADORAS: readonly InfoCalculadora[] = [
  {
    id: 'ohm',
    titulo: t('Lei de Ohm', 'Ohm’s law'),
    resumo: t('Preencha dois valores e descubra o terceiro, com a potência de brinde.', 'Fill in two values and get the third, with the power as a bonus.'),
    formula: 'V = R × I',
    dica: t('Escolha qual grandeza calcular; o campo dela fica bloqueado.', 'Pick which quantity to solve for; its field is locked.'),
    ficha: 'resistor',
  },
  {
    id: 'potencia',
    titulo: t('Potência no resistor', 'Resistor power'),
    resumo: t('Quanto calor o resistor dissipa e de quantos watts ele precisa.', 'How much heat the resistor dissipates and how many watts it needs.'),
    formula: 'P = V² / R',
    dica: t('Use um resistor com pelo menos o dobro da potência calculada.', 'Use a resistor rated for at least twice the computed power.'),
    ficha: 'resistor',
  },
  {
    id: 'led',
    titulo: t('Resistor para LED', 'LED resistor'),
    resumo: t('O resistor certo para a cor do LED, a fonte e a corrente que você quer.', 'The right resistor for the LED color, the supply and the current you want.'),
    formula: t('R = (V_fonte − V_LED) / I', 'R = (V_supply − V_LED) / I'),
    dica: t('O valor comercial é o próximo da série E12 acima do ideal, para a corrente ficar um pouco abaixo da escolhida.', 'The standard value is the next E12 value above the ideal one, so the current ends up slightly below your choice.'),
    ficha: 'led',
  },
  {
    id: 'divisor',
    titulo: t('Divisor de tensão', 'Voltage divider'),
    resumo: t('A tensão no meio de dois resistores, e quanto eles consomem.', 'The voltage between two resistors, and how much they draw.'),
    formula: t('V_saída = V × R2 / (R1 + R2)', 'V_out = V × R2 / (R1 + R2)'),
    dica: t('Para ler com o ADC, mantenha a soma entre 10 kΩ e 100 kΩ: baixa demais gasta energia, alta demais pega ruído.', 'For an ADC, keep the sum between 10 kΩ and 100 kΩ: too low wastes power, too high picks up noise.'),
    ficha: 'potenciometro',
  },
  {
    id: 'cores',
    titulo: t('Código de cores', 'Color code'),
    resumo: t('Monte as faixas e leia o valor, ou digite o valor e veja as cores.', 'Set the bands and read the value, or type the value and see the colors.'),
    formula: t('faixas × 10^multiplicador', 'bands × 10^multiplier'),
    dica: t('Comece pela ponta oposta à faixa dourada ou prateada. Digite valores como 220, 4k7 ou 1M.', 'Start from the end opposite the gold or silver band. Type values such as 220, 4k7 or 1M.'),
    ficha: 'resistor',
  },
  {
    id: 'rc',
    titulo: t('Constante de tempo RC', 'RC time constant'),
    resumo: t('Quanto um capacitor demora para carregar por um resistor, e a frequência de corte do filtro.', 'How long a capacitor takes to charge through a resistor, and the filter cutoff frequency.'),
    formula: 'τ = R × C · f_c = 1 / (2π × R × C)',
    dica: t('Em 1τ a carga chega a 63 %; em 5τ, a 99,3 %.', 'At 1τ the charge reaches 63 %; at 5τ, 99.3 %.'),
    ficha: 'capacitor',
  },
  {
    id: 'ne555',
    titulo: t('NE555 astável', 'Astable NE555'),
    resumo: t('Frequência, tempos alto e baixo e ciclo de trabalho do pisca com 555.', 'Frequency, high and low times and duty cycle of a 555 blinker.'),
    formula: t('f = 1,44 / ((R1 + 2 × R2) × C)', 'f = 1.44 / ((R1 + 2 × R2) × C)'),
    dica: t('O ciclo sempre fica acima de 50 % nesta ligação; R2 bem maior que R1 aproxima de 50 %.', 'Duty cycle is always above 50 % in this circuit; R2 much larger than R1 brings it close to 50 %.'),
    ficha: 'capacitor',
  },
  {
    id: 'capacitor',
    titulo: t('Código de capacitor', 'Capacitor code'),
    resumo: t('Traduza o número impresso no capacitor cerâmico para pF, nF e µF.', 'Translate the number printed on a ceramic capacitor into pF, nF and µF.'),
    formula: t('AB × 10^C pF', 'AB × 10^C pF'),
    dica: t('104 é o mais comum de todos: 100 nF, o capacitor de desacoplamento.', '104 is the most common of all: 100 nF, the decoupling capacitor.'),
    ficha: 'capacitor',
  },
  {
    id: 'bateria',
    titulo: t('Autonomia de bateria', 'Battery runtime'),
    resumo: t('Por quanto tempo uma bateria segura o seu projeto.', 'How long a battery keeps your project running.'),
    formula: t('horas = mAh × aproveitamento / mA', 'hours = mAh × efficiency / mA'),
    dica: t('Meça o consumo médio com o multímetro em série; picos do Wi-Fi contam.', 'Measure the average draw with the meter in series; Wi-Fi spikes count.'),
    ficha: null,
  },
];

const PORID = new Map(CALCULADORAS.map((c) => [c.id, c]));

export const calculadoraPorId = (id: string | null | undefined): InfoCalculadora | undefined => (id ? PORID.get(id as Calculadora) : undefined);
