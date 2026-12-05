import { fio, t } from '../base';
import type { Laboratorio } from '../tipos';
import { biblioteca, gravarPico, gravarUno } from './comandos';

const VERDE = '#34c759';

export const LABS_NOVOS: readonly Laboratorio[] = [
  {
    id: 'uno-dht22',
    placa: 'uno-r3',
    tema: 'sensores',
    numero: 6,
    icone: 'termometro',
    titulo: t('Temperatura e umidade', 'Temperature and humidity'),
    resumo: t('Um fio só, 40 bits por leitura e o protocolo do DHT22.', 'One wire, 40 bits per reading and the DHT22 protocol.'),
    pecas: ['dht22', 'protoboard'],
    partes: ['digitais', 'alimentacao'],
    como: [
      t('O Uno segura o pino de dados em baixo por cerca de 1 ms para acordar o sensor. O DHT22 responde com 40 bits: 16 de umidade, 16 de temperatura e 8 de soma de verificação, cada bit marcado pela duração do pulso em alto.', 'The Uno holds the data pin low for about 1 ms to wake the sensor. The DHT22 answers with 40 bits: 16 for humidity, 16 for temperature and 8 for a checksum, each bit encoded by how long the pulse stays high.'),
      t('O sensor precisa de 2 s entre leituras. Leituras que falham com frequência indicam fio comprido demais ou falta do pull-up de 10 kΩ, que a maioria dos módulos já traz.', 'The sensor needs 2 s between readings. Frequent failures point to a wire that is too long or a missing 10 kΩ pull-up, which most modules already include.'),
    ],
    fiacao: {
      modulo: 'DHT22',
      ligacoes: [
        fio('VCC', '5V', 'vermelho', t('Alimentação de 3,3 a 5 V', '3.3 to 5 V supply')),
        fio('DATA', 'D2', 'amarelo', t('Dados num fio só, com pull-up de 10 kΩ', 'Single-wire data with a 10 kΩ pull-up')),
        fio('GND', 'GND', 'preto', t('Terra', 'Ground')),
      ],
    },
    comandos: [biblioteca('DHT sensor library'), ...gravarUno('uno-dht22')],
    passos: [
      t('Instale a biblioteca DHT sensor library.', 'Install the DHT sensor library.'),
      t('Ligue o sensor e grave o sketch.', 'Wire the sensor and upload the sketch.'),
      t('Abra o monitor e sopre perto do sensor: a umidade sobe em poucos segundos.', 'Open the monitor and breathe near the sensor: humidity rises within seconds.'),
    ],
    previa: {
      tipo: 'serial',
      titulo: 'Monitor serial · 9600',
      inicio: ['Rumo · Uno 06 · DHT22', 'Lendo a cada 2 s'],
      periodico: { ms: 2000, linhas: ['Umidade: 58.2 %  Temperatura: 24.6 °C', 'Umidade: 58.4 %  Temperatura: 24.6 °C', 'Umidade: 58.3 %  Temperatura: 24.7 °C', 'Umidade: 58.1 %  Temperatura: 24.7 °C'] },
      comandos: [
        { nome: 'soprar', resposta: ['Umidade: 81.7 %  Temperatura: 26.1 °C', 'Umidade: 76.4 %  Temperatura: 25.8 °C'] },
        { nome: 'desligar', resposta: ['Falha na leitura: confira o fio de dados'] },
        { nome: 'gelo', resposta: ['Umidade: 64.0 %  Temperatura: 9.8 °C'] },
      ],
    },
    explicacaoPrevia: t('Uma leitura a cada 2 s. Mande soprar, gelo ou desligar para ver o sensor reagir.', 'One reading every 2 s. Send soprar (breathe), gelo (ice) or desligar (unplug) to see the sensor react.'),
    codigo: {
      arquivo: 'uno-dht22/uno-dht22.ino',
      texto: `#include <DHT.h>

DHT dht(2, DHT22);

void setup() {
  Serial.begin(9600);
  dht.begin();
  Serial.println("Lendo a cada 2 s");
}

void loop() {
  delay(2000);
  float umidade = dht.readHumidity();
  float temperatura = dht.readTemperature();
  if (isnan(umidade) || isnan(temperatura)) {
    Serial.println("Falha na leitura: confira o fio de dados");
    return;
  }
  Serial.print("Umidade: ");
  Serial.print(umidade, 1);
  Serial.print(" %  Temperatura: ");
  Serial.print(temperatura, 1);
  Serial.println(" °C");
}`,
    },
  },
  {
    id: 'uno-debounce',
    placa: 'uno-r3',
    tema: 'inicio',
    numero: 7,
    icone: 'botao',
    titulo: t('Botão com debounce', 'Button with debounce'),
    resumo: t('Conte apertos de verdade com INPUT_PULLUP e millis().', 'Count real presses with INPUT_PULLUP and millis().'),
    pecas: ['botao', 'led-resistor', 'protoboard'],
    partes: ['digitais', 'mcu'],
    como: [
      t('Com INPUT_PULLUP, um resistor interno de 20 a 50 kΩ segura o pino em 5 V. O botão liga o pino ao GND, então apertado lê LOW e solto lê HIGH.', 'With INPUT_PULLUP an internal 20 to 50 kΩ resistor holds the pin at 5 V. The button ties the pin to GND, so pressed reads LOW and released reads HIGH.'),
      t('O contato quica por alguns milissegundos. O código só aceita a mudança se ela durar mais de 30 ms, medidos com millis(), sem travar o loop como faria um delay().', 'The contact bounces for a few milliseconds. The code accepts a change only if it lasts more than 30 ms, measured with millis(), without blocking the loop the way delay() would.'),
    ],
    fiacao: {
      modulo: 'SW + LED',
      ligacoes: [
        fio('SW', 'D2', 'amarelo', t('Entrada com pull-up interno', 'Input with internal pull-up')),
        fio('SW', 'GND', 'preto', t('O botão fecha para o terra', 'The button closes to ground')),
        fio('LED +', 'D8', 'verde', t('Pelo resistor de 220 Ω', 'Through the 220 Ω resistor')),
        fio('LED −', 'GND', 'preto', t('Terra', 'Ground')),
      ],
    },
    comandos: gravarUno('uno-debounce'),
    passos: [
      t('Monte o botão entre D2 e GND e o LED com resistor em D8.', 'Place the button between D2 and GND and the LED with its resistor on D8.'),
      t('Grave e abra o monitor serial.', 'Upload and open the serial monitor.'),
      t('Aperte várias vezes rápido: a contagem sobe uma vez por aperto.', 'Press several times quickly: the count goes up once per press.'),
    ],
    previa: {
      tipo: 'serial',
      titulo: 'Monitor serial · 9600',
      inicio: ['Rumo · Uno 07 · Debounce', 'Apertos: 0'],
      led: { cor: '#ff3b30', modo: 'apagado' },
      comandos: [
        { nome: 'apertar', resposta: ['Borda aceita depois de 30 ms estável', 'Apertos: 1'], led: { cor: '#ff3b30', modo: 'aceso' } },
        { nome: 'quicar', resposta: ['3 bordas em 4 ms ignoradas', 'Nenhum aperto contado'] },
        { nome: 'sem-filtro', resposta: ['Sem debounce: o mesmo aperto virou 4', 'Apertos: 4'], led: { cor: '#ff3b30', modo: 'pisca' } },
        { nome: 'soltar', resposta: ['Pino em HIGH: botão solto'] },
      ],
    },
    explicacaoPrevia: t('Compare apertar, quicar e sem-filtro para ver o que o debounce evita.', 'Compare apertar, quicar and sem-filtro to see what debouncing prevents.'),
    codigo: {
      arquivo: 'uno-debounce/uno-debounce.ino',
      texto: `const int BOTAO = 2, LED = 8;
const unsigned long ESPERA = 30;

int lido = HIGH;
int estavel = HIGH;
unsigned long mudou = 0;
unsigned long apertos = 0;
bool aceso = false;

void setup() {
  Serial.begin(9600);
  pinMode(BOTAO, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  Serial.println("Apertos: 0");
}

void loop() {
  int leitura = digitalRead(BOTAO);
  if (leitura != lido) {
    mudou = millis();
    lido = leitura;
  }
  if (millis() - mudou > ESPERA && leitura != estavel) {
    estavel = leitura;
    if (estavel == LOW) {
      apertos++;
      aceso = !aceso;
      digitalWrite(LED, aceso);
      Serial.print("Apertos: ");
      Serial.println(apertos);
    }
  }
}`,
    },
  },
  {
    id: 'hc595-leds',
    placa: 'hc595',
    tema: 'deslocamento',
    numero: 1,
    icone: 'led',
    titulo: t('Oito LEDs com três fios', 'Eight LEDs with three wires'),
    resumo: t('shiftOut() manda um byte bit a bit e a trava mostra tudo de uma vez.', 'shiftOut() sends a byte bit by bit and the latch shows it all at once.'),
    pecas: ['ci-74hc595', 'arduino', 'protoboard'],
    partes: ['ci', 'leds', 'pinos'],
    como: [
      t('A cada pulso em SH_CP, o 74HC595 empurra o bit de DS para dentro e desloca os outros uma casa. Depois de oito pulsos, o byte inteiro está no registrador interno.', 'On every SH_CP pulse the 74HC595 pushes the DS bit in and shifts the others one place. After eight pulses the whole byte sits in the internal register.'),
      t('Um pulso em ST_CP copia o registrador para as saídas de uma vez, sem os LEDs piscarem no meio do caminho. Ligando Q7′ ao DS de outro chip, os mesmos três fios controlam 16, 24 ou mais saídas.', 'An ST_CP pulse copies the register to the outputs at once, with no flicker along the way. Wiring Q7′ to the DS of another chip lets the same three wires drive 16, 24 or more outputs.'),
    ],
    fiacao: {
      modulo: '74HC595',
      ligacoes: [
        fio('VCC', '5V', 'vermelho', t('Alimentação', 'Power')),
        fio('GND', 'GND', 'preto', t('Terra', 'Ground')),
        fio('DS', 'D11', 'amarelo', t('Dados, um bit por vez', 'Data, one bit at a time')),
        fio('SH', 'D12', 'verde', t('Relógio de deslocamento', 'Shift clock')),
        fio('ST', 'D8', 'azul', t('Trava: mostra o byte', 'Latch: shows the byte')),
      ],
    },
    comandos: gravarUno('hc595-leds'),
    passos: [
      t('Ligue os cinco fios do Uno à barra da placa.', 'Wire the five Uno pins to the board header.'),
      t('Grave o sketch e abra o monitor serial.', 'Upload the sketch and open the serial monitor.'),
      t('Mande padrões como 10101010 ou 11110000 e veja os LEDs.', 'Send patterns such as 10101010 or 11110000 and watch the LEDs.'),
    ],
    previa: {
      tipo: 'serial',
      titulo: 'Monitor serial · 9600',
      inicio: ['Rumo · 74HC595', 'Digite 8 bits (0 e 1)'],
      comandos: [
        { nome: '10101010', resposta: ['Enviado 0xAA', 'Q7 Q6 Q5 Q4 Q3 Q2 Q1 Q0', ' ●  ○  ●  ○  ●  ○  ●  ○'] },
        { nome: '11110000', resposta: ['Enviado 0xF0', 'Q7 Q6 Q5 Q4 Q3 Q2 Q1 Q0', ' ●  ●  ●  ●  ○  ○  ○  ○'] },
        { nome: '00000001', resposta: ['Enviado 0x01', 'Q7 Q6 Q5 Q4 Q3 Q2 Q1 Q0', ' ○  ○  ○  ○  ○  ○  ○  ●'] },
        { nome: '11111111', resposta: ['Enviado 0xFF', 'Q7 Q6 Q5 Q4 Q3 Q2 Q1 Q0', ' ●  ●  ●  ●  ●  ●  ●  ●', '8 LEDs × 13 mA ≈ 104 mA: acima dos 70 mA do chip'] },
      ],
    },
    explicacaoPrevia: t('Cada padrão enviado aparece nos LEDs na ordem Q7 a Q0, porque shiftOut usa MSBFIRST.', 'Each pattern appears on the LEDs in Q7 to Q0 order, because shiftOut uses MSBFIRST.'),
    codigo: {
      arquivo: 'hc595-leds/hc595-leds.ino',
      texto: `const int DADOS = 11, RELOGIO = 12, TRAVA = 8;

void mostrar(byte valor) {
  digitalWrite(TRAVA, LOW);
  shiftOut(DADOS, RELOGIO, MSBFIRST, valor);
  digitalWrite(TRAVA, HIGH);
}

void setup() {
  Serial.begin(9600);
  pinMode(DADOS, OUTPUT);
  pinMode(RELOGIO, OUTPUT);
  pinMode(TRAVA, OUTPUT);
  mostrar(0);
  Serial.println("Digite 8 bits (0 e 1)");
}

void loop() {
  if (!Serial.available()) return;
  String linha = Serial.readStringUntil('\\n');
  linha.trim();
  if (linha.length() != 8) return;
  byte valor = strtol(linha.c_str(), nullptr, 2);
  mostrar(valor);
  Serial.print("Enviado 0x");
  Serial.println(valor, HEX);
}`,
    },
  },
  {
    id: 'teclado-senha',
    placa: 'teclado-4x4',
    tema: 'leitura',
    numero: 1,
    icone: 'chave',
    titulo: t('Senha no teclado 4×4', 'Passcode on a 4×4 keypad'),
    resumo: t('Varra linhas e colunas e confira uma senha de quatro dígitos.', 'Scan rows and columns and check a four-digit passcode.'),
    pecas: ['teclado-4x4', 'arduino', 'led-resistor'],
    partes: ['teclas', 'linhas', 'colunas'],
    como: [
      t('As colunas ficam como entradas com pull-up. O código põe uma linha em LOW por vez e lê as colunas: a coluna que cair para LOW revela a tecla apertada naquela linha.', 'The columns are inputs with pull-ups. The code drives one row LOW at a time and reads the columns: the column that drops LOW reveals the key pressed on that row.'),
      t('A biblioteca Keypad faz a varredura e o debounce. O sketch junta as teclas num texto: # confere e * apaga. Com a senha certa, o LED acende por dois segundos.', 'The Keypad library handles scanning and debounce. The sketch collects keys into a string: # checks and * clears. With the right passcode the LED lights for two seconds.'),
    ],
    fiacao: {
      modulo: 'Teclado 4×4',
      ligacoes: [
        fio('L1', 'D9', 'amarelo', t('Linha 1: 1 2 3 A', 'Row 1: 1 2 3 A')),
        fio('L2', 'D8', 'amarelo', t('Linha 2: 4 5 6 B', 'Row 2: 4 5 6 B')),
        fio('L3', 'D7', 'amarelo', t('Linha 3: 7 8 9 C', 'Row 3: 7 8 9 C')),
        fio('L4', 'D6', 'amarelo', t('Linha 4: * 0 # D', 'Row 4: * 0 # D')),
        fio('C1', 'D5', 'azul', t('Coluna 1', 'Column 1')),
        fio('C2', 'D4', 'azul', t('Coluna 2', 'Column 2')),
        fio('C3', 'D3', 'azul', t('Coluna 3', 'Column 3')),
        fio('C4', 'D2', 'azul', t('Coluna 4', 'Column 4')),
      ],
    },
    comandos: [biblioteca('Keypad'), ...gravarUno('teclado-senha')],
    passos: [
      t('Instale a biblioteca Keypad.', 'Install the Keypad library.'),
      t('Ligue os oito fios na ordem L1 a C4 e o LED com resistor em D12.', 'Wire the eight pins in order R1 to C4 and the LED with its resistor on D12.'),
      t('Digite 1234 e # para abrir; * apaga o que foi digitado.', 'Type 1234 and # to unlock; * clears what you typed.'),
    ],
    previa: {
      tipo: 'serial',
      titulo: 'Monitor serial · 9600',
      inicio: ['Rumo · Teclado 4×4', 'Digite a senha e #'],
      led: { cor: VERDE, modo: 'apagado' },
      comandos: [
        { nome: '1234#', resposta: ['****', 'Senha correta: aberto'], led: { cor: VERDE, modo: 'aceso' } },
        { nome: '9999#', resposta: ['****', 'Senha errada'], led: { cor: VERDE, modo: 'apagado' } },
        { nome: '*', resposta: ['Apagado'], led: { cor: VERDE, modo: 'apagado' } },
        { nome: 'A', resposta: ['Tecla A: linha 1, coluna 4'] },
      ],
    },
    explicacaoPrevia: t('Mande uma sequência terminada em # como se fosse o teclado.', 'Send a sequence ending in # as if it came from the keypad.'),
    codigo: {
      arquivo: 'teclado-senha/teclado-senha.ino',
      texto: `#include <Keypad.h>

const byte LINHAS = 4, COLUNAS = 4;
char teclas[LINHAS][COLUNAS] = {
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
byte pinosLinhas[LINHAS] = {9, 8, 7, 6};
byte pinosColunas[COLUNAS] = {5, 4, 3, 2};
Keypad teclado = Keypad(makeKeymap(teclas), pinosLinhas, pinosColunas, LINHAS, COLUNAS);

const String SENHA = "1234";
const int LED = 12;
String digitado = "";

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  Serial.println("Digite a senha e #");
}

void loop() {
  char tecla = teclado.getKey();
  if (!tecla) return;
  if (tecla == '*') {
    digitado = "";
    Serial.println("Apagado");
  } else if (tecla == '#') {
    bool certa = digitado == SENHA;
    Serial.println(certa ? "Senha correta: aberto" : "Senha errada");
    digitalWrite(LED, certa);
    delay(2000);
    digitalWrite(LED, LOW);
    digitado = "";
  } else {
    digitado += tecla;
    Serial.print('*');
  }
}`,
    },
  },
  {
    id: 'ads1115-leitura',
    placa: 'ads1115',
    tema: 'medicao',
    numero: 1,
    icone: 'onda',
    titulo: t('Medir com 16 bits', 'Measure with 16 bits'),
    resumo: t('Compare o ADC do Uno com o ADS1115 lendo o mesmo potenciômetro.', 'Compare the Uno ADC with the ADS1115 reading the same potentiometer.'),
    pecas: ['ads1115', 'potenciometro', 'arduino'],
    partes: ['ci', 'pinos', 'pullups'],
    como: [
      t('O ADC do Uno divide 5 V em 1024 degraus de 4,9 mV. O ADS1115 com ganho 1 mede ±4,096 V em degraus de 0,125 mV: quase 40 vezes mais fino.', 'The Uno ADC splits 5 V into 1024 steps of 4.9 mV. The ADS1115 at gain 1 measures ±4.096 V in 0.125 mV steps: almost 40 times finer.'),
      t('O ganho escolhe a faixa: ganho 16 mede só ±0,256 V, com degraus de 7,8 µV, bom para sinais pequenos. Seja qual for o ganho, nunca aplique mais que VDD + 0,3 V nos pinos.', 'Gain picks the range: gain 16 measures only ±0.256 V, with 7.8 µV steps, good for small signals. Whatever the gain, never apply more than VDD + 0.3 V to the pins.'),
    ],
    fiacao: {
      modulo: 'ADS1115',
      ligacoes: [
        fio('VDD', '5V', 'vermelho', t('Alimentação', 'Power')),
        fio('GND', 'GND', 'preto', t('Terra comum', 'Shared ground')),
        fio('SCL', 'A5', 'amarelo', t('Relógio do I²C', 'I²C clock')),
        fio('SDA', 'A4', 'verde', t('Dados do I²C', 'I²C data')),
        fio('A0', 'A0', 'laranja', t('O cursor do potenciômetro vai aos dois A0', 'The potentiometer wiper goes to both A0 pins')),
      ],
    },
    comandos: [biblioteca('Adafruit ADS1X15'), ...gravarUno('ads1115-leitura')],
    passos: [
      t('Instale a biblioteca Adafruit ADS1X15.', 'Install the Adafruit ADS1X15 library.'),
      t('Ligue o módulo e o potenciômetro entre 5 V e GND.', 'Wire the module and the potentiometer between 5 V and GND.'),
      t('Gire o potenciômetro e compare as duas leituras.', 'Turn the potentiometer and compare both readings.'),
    ],
    previa: {
      tipo: 'serial',
      titulo: 'Monitor serial · 9600',
      inicio: ['Rumo · ADS1115 em 0x48', 'Ganho 1: ±4,096 V, 0,125 mV por degrau'],
      periodico: { ms: 1000, linhas: ['Uno: 512 (2.502 V)   ADS1115: 20011 (2.5014 V)', 'Uno: 512 (2.502 V)   ADS1115: 20009 (2.5011 V)', 'Uno: 513 (2.507 V)   ADS1115: 20013 (2.5016 V)'] },
      comandos: [
        { nome: 'scan', resposta: ['I²C: dispositivo em 0x48'] },
        { nome: 'ganho 16', resposta: ['Ganho 16: ±0,256 V, 7,8 µV por degrau', 'ADS1115: 32767 (saturado: 2,5 V passa da faixa)'] },
        { nome: 'ganho 1', resposta: ['Ganho 1: ±4,096 V, 0,125 mV por degrau'] },
      ],
    },
    explicacaoPrevia: t('As duas leituras chegam a cada segundo. Troque o ganho para ver a faixa mudar.', 'Both readings arrive every second. Change the gain to see the range change.'),
    codigo: {
      arquivo: 'ads1115-leitura/ads1115-leitura.ino',
      texto: `#include <Adafruit_ADS1X15.h>

Adafruit_ADS1115 ads;

void setup() {
  Serial.begin(9600);
  if (!ads.begin(0x48)) {
    Serial.println("ADS1115 nao encontrado");
    while (true) {}
  }
  ads.setGain(GAIN_ONE);
}

void loop() {
  int bruto = analogRead(A0);
  int16_t leitura = ads.readADC_SingleEnded(0);
  Serial.print("Uno: ");
  Serial.print(bruto);
  Serial.print(" (");
  Serial.print(bruto * 5.0 / 1023, 3);
  Serial.print(" V)   ADS1115: ");
  Serial.print(leitura);
  Serial.print(" (");
  Serial.print(ads.computeVolts(leitura), 4);
  Serial.println(" V)");
  delay(1000);
}`,
    },
  },
  {
    id: 'rp2040-arcoiris',
    placa: 'rp2040-zero',
    tema: 'inicio',
    numero: 1,
    icone: 'led',
    titulo: t('Arco-íris no LED RGB', 'Rainbow on the RGB LED'),
    resumo: t('MicroPython, o módulo neopixel e todas as cores no WS2812 do GP16.', 'MicroPython, the neopixel module and every color on the GP16 WS2812.'),
    pecas: ['cabo-usbc'],
    partes: ['rgb', 'mcu', 'usb', 'botoes'],
    como: [
      t('O WS2812 recebe 24 bits por LED, 8 para cada cor, num único fio com pulsos de 0,4 e 0,8 µs. No RP2040, o módulo neopixel gera esse sinal num bloco PIO, sem ocupar o processador.', 'The WS2812 takes 24 bits per LED, 8 per color, over a single wire with 0.4 and 0.8 µs pulses. On the RP2040 the neopixel module generates that signal in a PIO block, leaving the CPU free.'),
      t('O arco-íris percorre o círculo de cores: a cada passo, vermelho, verde e azul trocam de peso. Brilho 30 de 255 já basta. Se vermelho e verde aparecerem trocados, inverta os dois na tupla: alguns lotes usam outra ordem de cor.', 'The rainbow walks around the color wheel: each step shifts the weight between red, green and blue. Brightness 30 out of 255 is plenty. If red and green show up swapped, swap them in the tuple: some batches use a different color order.'),
    ],
    fiacao: null,
    comandos: gravarPico('arcoiris.py'),
    passos: [
      t('Segure BOOT, ligue o cabo e copie o .uf2 do MicroPython para o RP2040.', 'Hold BOOT, plug in the cable and copy the MicroPython .uf2 to the RP2040.'),
      t('Copie o arcoiris.py como main.py.', 'Copy arcoiris.py as main.py.'),
      t('Reinicie, interrompa com Ctrl+C e teste cor() no REPL.', 'Reset, interrupt with Ctrl+C and try cor() in the REPL.'),
    ],
    previa: {
      tipo: 'serial',
      titulo: 'REPL · MicroPython v1.24',
      inicio: ['MicroPython v1.24.0 on 2024-10-25; Waveshare RP2040-Zero with RP2040', 'Rumo · RP2040-Zero · arco-íris no GP16'],
      led: { cor: '#b05cff', modo: 'respira' },
      comandos: [
        { nome: 'cor(255, 0, 0)', resposta: ['>>> cor(255, 0, 0)'], led: { cor: '#ff3b30', modo: 'aceso' } },
        { nome: 'cor(0, 255, 0)', resposta: ['>>> cor(0, 255, 0)'], led: { cor: VERDE, modo: 'aceso' } },
        { nome: 'cor(0, 0, 255)', resposta: ['>>> cor(0, 0, 255)'], led: { cor: '#2f7bff', modo: 'aceso' } },
        { nome: 'arco_iris()', resposta: ['>>> arco_iris()', 'girando as cores; Ctrl+C para parar'], led: { cor: '#b05cff', modo: 'respira' } },
        { nome: 'cor(0, 0, 0)', resposta: ['>>> cor(0, 0, 0)'], led: { cor: '#b05cff', modo: 'apagado' } },
      ],
    },
    explicacaoPrevia: t('Um REPL simulado: chame cor() ou arco_iris() e veja o LED.', 'A simulated REPL: call cor() or arco_iris() and watch the LED.'),
    codigo: {
      arquivo: 'arcoiris.py',
      texto: `import time
from machine import Pin
from neopixel import NeoPixel

led = NeoPixel(Pin(16), 1)
BRILHO = 30


def cor(r, g, b):
    led[0] = (int(r * BRILHO / 255), int(g * BRILHO / 255), int(b * BRILHO / 255))
    led.write()


def roda(posicao):
    posicao %= 255
    if posicao < 85:
        return 255 - posicao * 3, posicao * 3, 0
    if posicao < 170:
        posicao -= 85
        return 0, 255 - posicao * 3, posicao * 3
    posicao -= 170
    return posicao * 3, 0, 255 - posicao * 3


def arco_iris(espera=0.02):
    passo = 0
    while True:
        cor(*roda(passo))
        passo += 1
        time.sleep(espera)


arco_iris()`,
    },
  },
];
