import { t } from '../base';
import type { Comando } from '../tipos';

export const gravarUno = (pasta: string): Comando[] => [
  { rotulo: t('Instalar o núcleo AVR (uma vez)', 'Install the AVR core (once)'), linha: 'arduino-cli core install arduino:avr' },
  { rotulo: t('Compilar', 'Compile'), linha: `arduino-cli compile --fqbn arduino:avr:uno ${pasta}` },
  { rotulo: t('Gravar (troque COM3 pela sua porta)', 'Upload (swap COM3 for your port)'), linha: `arduino-cli upload -p COM3 --fqbn arduino:avr:uno ${pasta}` },
  { rotulo: t('Monitor serial', 'Serial monitor'), linha: 'arduino-cli monitor -p COM3 -c baudrate=9600' },
];

export const gravarPico = (arquivo: string): Comando[] => [
  { rotulo: t('Instalar o mpremote', 'Install mpremote'), linha: 'pip install mpremote' },
  { rotulo: t('Copiar como main.py', 'Copy as main.py'), linha: `mpremote cp ${arquivo} :main.py` },
  { rotulo: t('Reiniciar e ver a saída', 'Reset and watch the output'), linha: 'mpremote reset && mpremote repl' },
];

export const biblioteca = (nome: string): Comando => ({ rotulo: t('Instalar a biblioteca (uma vez)', 'Install the library (once)'), linha: `arduino-cli lib install "${nome}"` });
