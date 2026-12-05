import { t } from '../base';
import type { Etapa, ModuloTrilha, Texto, TipoEtapa } from '../tipos';

const etapa = (id: string, tipo: TipoEtapa, alvo: string, titulo: Texto, minutos: number): Etapa => ({ id, tipo, alvo, titulo, minutos });

export const TRILHA: readonly ModuloTrilha[] = [
  {
    id: 'fundamentos',
    numero: 1,
    titulo: t('Tensão, corrente e resistência', 'Voltage, current and resistance'),
    resumo: t('As três grandezas que explicam quase tudo numa placa, e a lei que liga as três.', 'The three quantities that explain almost everything on a board, and the law that ties them together.'),
    aula: [
      t('Pense num circuito como água num cano. A tensão é a pressão que empurra, a corrente é quanta água passa por segundo e a resistência é o estreitamento do cano. Sem um caminho fechado de volta ao GND, nada flui.', 'Think of a circuit as water in a pipe. Voltage is the pressure that pushes, current is how much water passes per second and resistance is the narrowing of the pipe. Without a closed path back to GND nothing flows.'),
      t('A lei de Ohm, V = R × I, liga as três. Se um LED vermelho cai 2 V e você quer 15 mA vindos de 5 V, sobram 3 V para o resistor: R = 3 / 0,015 = 200 Ω. Esse raciocínio aparece em todo projeto.', 'Ohm’s law, V = R × I, ties the three together. If a red LED drops 2 V and you want 15 mA from 5 V, 3 V are left for the resistor: R = 3 / 0.015 = 200 Ω. That reasoning shows up in every project.'),
      t('Toda corrente que atravessa uma resistência vira calor: P = V × I. É por isso que resistores têm potência nominal e que um curto-circuito esquenta tanto.', 'All current through a resistance becomes heat: P = V × I. That is why resistors have a power rating and why a short circuit gets so hot.'),
    ],
    conceitos: [
      t('Tensão se mede em paralelo; corrente, em série.', 'Voltage is measured in parallel; current, in series.'),
      t('Em série, as resistências se somam e a corrente é a mesma em todas.', 'In series, resistances add up and the current is the same through all.'),
      t('Em paralelo, a tensão é a mesma e a corrente se divide.', 'In parallel, the voltage is the same and the current splits.'),
      t('Todo circuito precisa de um caminho de volta ao GND.', 'Every circuit needs a path back to GND.'),
    ],
    etapas: [
      etapa('fundamentos-tensao', 'glossario', 'tensao', t('O que é tensão', 'What voltage is'), 3),
      etapa('fundamentos-corrente', 'glossario', 'corrente', t('O que é corrente', 'What current is'), 3),
      etapa('fundamentos-resistor', 'ficha', 'resistor', t('Ficha do resistor', 'Resistor sheet'), 8),
      etapa('fundamentos-ohm', 'calculadora', 'ohm', t('Calcule com a lei de Ohm', 'Calculate with Ohm’s law'), 5),
      etapa('fundamentos-cores', 'calculadora', 'cores', t('Leia o código de cores', 'Read the color code'), 6),
      etapa('fundamentos-potencia', 'calculadora', 'potencia', t('Quanto o resistor esquenta', 'How hot the resistor gets'), 5),
      etapa('fundamentos-ola-led', 'missao', 'ola-led', t('Acenda o primeiro LED na bancada', 'Light your first LED on the bench'), 10),
    ],
  },
  {
    id: 'passivos',
    numero: 2,
    titulo: t('Capacitores, bobinas e divisores', 'Capacitors, coils and dividers'),
    resumo: t('Os componentes que guardam energia, marcam o tempo e transformam uma tensão em outra.', 'The parts that store energy, keep time and turn one voltage into another.'),
    aula: [
      t('Capacitores guardam energia no campo elétrico e bobinas, no campo magnético. Os dois reagem a mudanças: o capacitor segura a tensão e a bobina segura a corrente.', 'Capacitors store energy in an electric field and coils in a magnetic field. Both react to change: a capacitor holds the voltage steady and a coil holds the current steady.'),
      t('Com um resistor, o capacitor vira um relógio. A constante de tempo τ = R × C diz quanto ele demora para carregar: 63 % em um τ, quase tudo em 5τ. Pisca-piscas, filtros e o debounce de botões usam isso.', 'With a resistor, a capacitor becomes a clock. The time constant τ = R × C says how long it takes to charge: 63 % in one τ, almost all of it in 5τ. Blinkers, filters and button debounce rely on it.'),
      t('Dois resistores em série formam um divisor de tensão. Trocando um deles por um potenciômetro ou por um LDR, a tensão do meio passa a contar uma posição ou a quantidade de luz para a entrada analógica.', 'Two resistors in series form a voltage divider. Swap one for a potentiometer or an LDR and the middle voltage starts reporting a position or the amount of light to an analog input.'),
    ],
    conceitos: [
      t('Capacitor eletrolítico tem polaridade; cerâmico não.', 'Electrolytic capacitors are polarized; ceramics are not.'),
      t('100 nF perto de cada CI estabiliza a alimentação.', '100 nF next to each IC steadies the supply.'),
      t('Vout = Vin × R2 / (R1 + R2).', 'Vout = Vin × R2 / (R1 + R2).'),
      t('Bobinas desligadas geram picos: use diodo de roda livre.', 'Coils switched off make spikes: use a flyback diode.'),
    ],
    etapas: [
      etapa('passivos-capacitor', 'ficha', 'capacitor', t('Ficha do capacitor', 'Capacitor sheet'), 8),
      etapa('passivos-rc', 'calculadora', 'rc', t('Constante de tempo RC', 'RC time constant'), 5),
      etapa('passivos-codigo', 'calculadora', 'capacitor', t('Decifre o código 104', 'Decode the 104 marking'), 4),
      etapa('passivos-potenciometro', 'ficha', 'potenciometro', t('Ficha do potenciômetro', 'Potentiometer sheet'), 6),
      etapa('passivos-divisor', 'calculadora', 'divisor', t('Monte um divisor de tensão', 'Build a voltage divider'), 5),
      etapa('passivos-dimmer', 'missao', 'dimmer', t('Dimmer na bancada', 'Dimmer on the bench'), 10),
      etapa('passivos-ldr', 'ficha', 'ldr', t('Ficha do LDR', 'LDR sheet'), 6),
      etapa('passivos-luz-noturna', 'missao', 'luz-noturna', t('Luz noturna na bancada', 'Night light on the bench'), 10),
      etapa('passivos-indutor', 'ficha', 'indutor', t('Ficha do indutor', 'Inductor sheet'), 6),
    ],
  },
  {
    id: 'semicondutores',
    numero: 3,
    titulo: t('Diodos, LEDs e transistores', 'Diodes, LEDs and transistors'),
    resumo: t('O silício que decide o sentido da corrente, acende luz e amplifica sinais.', 'The silicon that picks the direction of current, makes light and amplifies signals.'),
    aula: [
      t('Juntando silício tipo P e tipo N nasce a junção PN: conduz num sentido e bloqueia no outro, depois de uma pequena queda de cerca de 0,7 V. Isso é um diodo. Se o material emitir luz ao conduzir, é um LED.', 'Joining P-type and N-type silicon creates a PN junction: it conducts one way and blocks the other, after a small drop of about 0.7 V. That is a diode. If the material gives off light while conducting, it is an LED.'),
      t('Com três camadas, o transistor usa um sinal pequeno para controlar um grande. O bipolar é comandado por corrente na base; o MOSFET, por tensão no gate. Como chaves, deixam um pino de 20 mA ligar motores, relés e fitas de LED.', 'With three layers, a transistor uses a small signal to control a large one. A bipolar is driven by base current; a MOSFET by gate voltage. As switches they let a 20 mA pin run motors, relays and LED strips.'),
      t('O multivibrador astável mostra os dois transistores trabalhando juntos: cada um desliga o outro pela carga de um capacitor, e os LEDs piscam alternados sem nenhum chip.', 'The astable multivibrator shows two transistors working together: each turns the other off through a capacitor’s charge, and the LEDs blink in turn with no chip at all.'),
    ],
    conceitos: [
      t('A faixa do diodo marca o cátodo.', 'The diode stripe marks the cathode.'),
      t('LED sempre com resistor em série.', 'Always use a series resistor with an LED.'),
      t('Transistor como chave: base com resistor, emissor no GND.', 'Transistor as a switch: base resistor, emitter to GND.'),
      t('MOSFET de nível lógico conduz com 3,3 a 5 V no gate.', 'Logic-level MOSFETs conduct with 3.3 to 5 V on the gate.'),
    ],
    etapas: [
      etapa('semicondutores-diodo', 'ficha', 'diodo', t('Ficha do diodo', 'Diode sheet'), 7),
      etapa('semicondutores-led', 'ficha', 'led', t('Ficha do LED', 'LED sheet'), 6),
      etapa('semicondutores-calc-led', 'calculadora', 'led', t('Resistor certo para o LED', 'The right resistor for an LED'), 4),
      etapa('semicondutores-transistor', 'ficha', 'transistor', t('Ficha do transistor bipolar', 'Bipolar transistor sheet'), 8),
      etapa('semicondutores-mosfet', 'ficha', 'mosfet', t('Ficha do MOSFET', 'MOSFET sheet'), 8),
      etapa('semicondutores-astavel', 'placa', 'astavel', t('Explore o multivibrador astável', 'Explore the astable multivibrator'), 6),
      etapa('semicondutores-montar', 'montagem', 'astavel', t('Monte e solde o astável', 'Build and solder the astable'), 12),
    ],
  },
  {
    id: 'primeiro-codigo',
    numero: 4,
    titulo: t('Primeiros programas', 'First programs'),
    resumo: t('Grave código num microcontrolador, pisque LEDs, leia botões e entenda o clock.', 'Flash code to a microcontroller, blink LEDs, read buttons and understand the clock.'),
    aula: [
      t('Um microcontrolador é um computador inteiro num chip: processador, memória e pinos que o programa pode ler e escrever. O firmware roda sozinho ao ligar, num laço que se repete para sempre.', 'A microcontroller is a whole computer on a chip: processor, memory and pins the program can read and write. The firmware runs by itself at power-up, in a loop that repeats forever.'),
      t('Pinos de saída acendem LEDs e acionam transistores; pinos de entrada leem botões e sensores. PWM finge uma tensão intermediária ligando e desligando rápido, e é assim que o brilho de um LED varia.', 'Output pins light LEDs and drive transistors; input pins read buttons and sensors. PWM fakes an in-between voltage by switching quickly, and that is how an LED dims.'),
      t('Tudo isso acontece no ritmo do clock, que vem de um cristal: 16 MHz no Uno, 125 MHz no Pico. Botões mecânicos quicam, então o código precisa de debounce para contar um aperto só.', 'All of this happens to the beat of the clock, which comes from a crystal: 16 MHz on the Uno, 125 MHz on the Pico. Mechanical buttons bounce, so code needs debounce to count a single press.'),
    ],
    conceitos: [
      t('setup() roda uma vez; loop() roda para sempre.', 'setup() runs once; loop() runs forever.'),
      t('INPUT_PULLUP evita entradas flutuando.', 'INPUT_PULLUP keeps inputs from floating.'),
      t('delay() trava o programa; millis() não.', 'delay() blocks the program; millis() does not.'),
      t('PWM muda a média, não a tensão do pino.', 'PWM changes the average, not the pin voltage.'),
    ],
    etapas: [
      etapa('codigo-blink', 'lab', 'uno-blink', t('Pisque o LED do Uno', 'Blink the Uno LED'), 15),
      etapa('codigo-fade', 'lab', 'uno-fade', t('Brilho com PWM', 'Brightness with PWM'), 15),
      etapa('codigo-botao', 'ficha', 'botao', t('Ficha do botão', 'Button sheet'), 6),
      etapa('codigo-debounce', 'lab', 'uno-debounce', t('Botão com debounce', 'Button with debounce'), 20),
      etapa('codigo-botao-led', 'missao', 'botao-led', t('Botão que acende, na bancada', 'Button that lights, on the bench'), 10),
      etapa('codigo-cristal', 'ficha', 'cristal', t('Ficha do cristal', 'Crystal sheet'), 6),
      etapa('codigo-pico', 'lab', 'pico-blink', t('MicroPython no Pico', 'MicroPython on the Pico'), 15),
      etapa('codigo-rp2040', 'lab', 'rp2040-arcoiris', t('Arco-íris no RP2040-Zero', 'Rainbow on the RP2040-Zero'), 15),
    ],
  },
  {
    id: 'sensores-atuadores',
    numero: 5,
    titulo: t('Sensores e atuadores', 'Sensors and actuators'),
    resumo: t('Meça o mundo e mexa nele: distância, temperatura, som, servos, relés e motores.', 'Measure the world and move it: distance, temperature, sound, servos, relays and motors.'),
    aula: [
      t('Sensores transformam uma grandeza física em sinal elétrico. Alguns entregam uma tensão para o ADC, outros um pulso que o código cronometra, e os mais modernos já mandam o número pronto por I²C ou por um protocolo próprio, como o DHT22.', 'Sensors turn a physical quantity into an electrical signal. Some give a voltage for the ADC, others a pulse the code times, and modern ones send the finished number over I²C or their own protocol, like the DHT22.'),
      t('Atuadores fazem o caminho inverso. Servos recebem um pulso de 1 a 2 ms a cada 20 ms e vão ao ângulo pedido; motores DC precisam de uma ponte H para girar nos dois sentidos; relés isolam cargas maiores.', 'Actuators go the other way. Servos take a 1 to 2 ms pulse every 20 ms and move to the requested angle; DC motors need an H-bridge to turn both ways; relays isolate larger loads.'),
      t('Quase todo atuador consome mais do que um pino aguenta. A regra é sempre a mesma: o pino só dá a ordem, e um transistor, driver ou módulo entrega a corrente, com o GND compartilhado.', 'Almost every actuator draws more than a pin can handle. The rule is always the same: the pin only gives the order, and a transistor, driver or module supplies the current, with a shared GND.'),
    ],
    conceitos: [
      t('Distância = tempo do eco × 0,0343 / 2 (cm).', 'Distance = echo time × 0.0343 / 2 (cm).'),
      t('Servo: pulso de 1 a 2 ms a cada 20 ms.', 'Servo: 1 to 2 ms pulse every 20 ms.'),
      t('Motores e relés nunca direto no pino.', 'Never drive motors or relays straight from a pin.'),
      t('Compartilhe o GND entre todas as fontes.', 'Share GND between every supply.'),
    ],
    etapas: [
      etapa('sensores-ultrassom', 'lab', 'uno-ultrassom', t('Distância por ultrassom', 'Ultrasonic distance'), 20),
      etapa('sensores-regua', 'missao', 'regua', t('Régua ultrassônica na bancada', 'Ultrasonic ruler on the bench'), 10),
      etapa('sensores-dht22', 'lab', 'uno-dht22', t('Temperatura e umidade com DHT22', 'Temperature and humidity with a DHT22'), 20),
      etapa('sensores-servo', 'lab', 'uno-servo', t('Servo com potenciômetro', 'Servo with a potentiometer'), 20),
      etapa('sensores-buzzer', 'ficha', 'buzzer', t('Ficha do buzzer', 'Buzzer sheet'), 5),
      etapa('sensores-melodia', 'missao', 'melodia', t('Melodia na bancada', 'Melody on the bench'), 10),
      etapa('sensores-rele', 'ficha', 'rele', t('Ficha do relé', 'Relay sheet'), 7),
      etapa('sensores-motor', 'lab', 'l298n-motor', t('Motor com ponte H', 'Motor with an H-bridge'), 20),
    ],
  },
  {
    id: 'comunicacao',
    numero: 6,
    titulo: t('Comunicação, telas e expansão', 'Communication, screens and expansion'),
    resumo: t('I²C, SPI e serial: como chips conversam, mostram informação e ganham mais pinos.', 'I²C, SPI and serial: how chips talk, show information and gain more pins.'),
    aula: [
      t('Quando um sensor ou uma tela é mais que um sinal liga-desliga, os dois lados precisam combinar um protocolo. A serial (UART) usa dois fios cruzados e uma velocidade fixa; o I²C usa dois fios compartilhados com endereços; o SPI usa um relógio e um fio de seleção por dispositivo e é bem mais rápido.', 'When a sensor or screen is more than an on-off signal, both sides must agree on a protocol. Serial (UART) uses two crossed wires and a fixed speed; I²C uses two shared wires with addresses; SPI uses a clock and one select line per device and is much faster.'),
      t('Faltou pino? Um registrador de deslocamento como o 74HC595 transforma três fios em oito saídas, e um teclado 4×4 lê 16 teclas com 8 pinos varrendo linhas e colunas. Um ADC externo de 16 bits, como o ADS1115, mede com muito mais precisão que o ADC interno.', 'Out of pins? A shift register such as the 74HC595 turns three wires into eight outputs, and a 4×4 keypad reads 16 keys with 8 pins by scanning rows and columns. A 16-bit external ADC such as the ADS1115 measures far more precisely than the internal ADC.'),
      t('Telas costumam usar I²C quando são pequenas, como o LCD 16×2 e o OLED, e SPI quando têm muitos pixels, como a ST7789, que precisa empurrar milhares de bytes por quadro.', 'Screens usually use I²C when small, like the 16×2 LCD and the OLED, and SPI when they have many pixels, like the ST7789, which must push thousands of bytes per frame.'),
    ],
    conceitos: [
      t('I²C: SDA, SCL e pull-ups; cada chip tem um endereço.', 'I²C: SDA, SCL and pull-ups; each chip has an address.'),
      t('SPI: SCK, MOSI, MISO e um CS por dispositivo.', 'SPI: SCK, MOSI, MISO and one CS per device.'),
      t('Serial: TX de um no RX do outro, mesma velocidade.', 'Serial: one side’s TX to the other’s RX, same speed.'),
      t('3,3 V e 5 V juntos pedem conversor de nível.', '3.3 V and 5 V together need a level shifter.'),
    ],
    etapas: [
      etapa('comunicacao-i2c', 'glossario', 'i2c', t('O que é I²C', 'What I²C is'), 3),
      etapa('comunicacao-lcd', 'lab', 'uno-lcd', t('LCD 16×2 por I²C', '16×2 LCD over I²C'), 20),
      etapa('comunicacao-ads1115', 'lab', 'ads1115-leitura', t('Medir com 16 bits', 'Measure with 16 bits'), 20),
      etapa('comunicacao-spi', 'glossario', 'spi', t('O que é SPI', 'What SPI is'), 3),
      etapa('comunicacao-595', 'lab', 'hc595-leds', t('Oito LEDs com três fios', 'Eight LEDs with three wires'), 20),
      etapa('comunicacao-teclado', 'lab', 'teclado-senha', t('Senha no teclado 4×4', 'Passcode on a 4×4 keypad'), 20),
      etapa('comunicacao-st7789', 'lab', 'tela-st7789', t('Tela ST7789 na ESP32-S3', 'ST7789 screen on the ESP32-S3'), 20),
      etapa('comunicacao-oled', 'missao', 'ola-oled', t('Olá na tela OLED', 'Hello on the OLED'), 10),
    ],
  },
  {
    id: 'sem-fio',
    numero: 7,
    titulo: t('Sem fio e IoT', 'Wireless and IoT'),
    resumo: t('Wi-Fi, Bluetooth e RFID na ESP32-S3: o microcontrolador sai da bancada e entra na rede.', 'Wi-Fi, Bluetooth and RFID on the ESP32-S3: the microcontroller leaves the bench and joins the network.'),
    aula: [
      t('A ESP32-S3 traz rádio de 2,4 GHz para Wi-Fi e Bluetooth Low Energy no mesmo chip. A antena desenhada na placa precisa de espaço livre: cobre, metal ou a mão por cima derrubam o alcance.', 'The ESP32-S3 has a 2.4 GHz radio for Wi-Fi and Bluetooth Low Energy on the same chip. The antenna drawn on the board needs clear space: copper, metal or a hand over it cut the range.'),
      t('O RSSI, em dBm, mostra a força do sinal: −50 dBm é ótimo, −80 dBm é o limite do usável. RFID funciona por indução a poucos centímetros: o leitor alimenta o cartão pelo campo magnético e lê seu identificador.', 'RSSI, in dBm, shows signal strength: −50 dBm is great, −80 dBm is about the usable limit. RFID works by induction at a few centimeters: the reader powers the card through the magnetic field and reads its ID.'),
      t('Rádios consomem picos de corrente acima de 300 mA. Fonte fraca ou cabo USB fino causam reinícios misteriosos no momento em que o Wi-Fi conecta.', 'Radios draw current spikes above 300 mA. A weak supply or thin USB cable causes mysterious resets right when Wi-Fi connects.'),
    ],
    conceitos: [
      t('2,4 GHz atravessa paredes melhor que 5 GHz.', '2.4 GHz goes through walls better than 5 GHz.'),
      t('RSSI mais perto de zero é sinal mais forte.', 'RSSI closer to zero means a stronger signal.'),
      t('Deixe a antena da placa longe de metal.', 'Keep the board antenna away from metal.'),
      t('Rádio ligado pede fonte com folga de corrente.', 'A running radio needs a supply with current headroom.'),
    ],
    etapas: [
      etapa('sem-fio-ola', 'lab', 'ola', t('Olá, bancada na ESP32-S3', 'Hello, bench on the ESP32-S3'), 15),
      etapa('sem-fio-wifi', 'lab', 'wifi-scan', t('Varredura de Wi-Fi', 'Wi-Fi scan'), 20),
      etapa('sem-fio-ble', 'lab', 'radar-ble', t('Radar Bluetooth', 'Bluetooth radar'), 20),
      etapa('sem-fio-rfid', 'lab', 'rfid-rc522', t('Leitor RC522', 'RC522 reader'), 20),
      etapa('sem-fio-quiz', 'quiz', 'esp32-s3', t('Quiz da ESP32-S3', 'ESP32-S3 quiz'), 5),
    ],
  },
  {
    id: 'energia',
    numero: 8,
    titulo: t('Energia e fontes', 'Power and supplies'),
    resumo: t('De onde vem a energia da placa: reguladores, conversores, baterias e o NE555.', 'Where a board gets its energy: regulators, converters, batteries and the NE555.'),
    aula: [
      t('Quase toda placa recebe uma tensão e precisa de outra: 12 V da fonte viram 5 V para o Arduino e 3,3 V para o sensor. Reguladores lineares fazem isso de forma simples e silenciosa, mas jogam a diferença fora como calor.', 'Almost every board receives one voltage and needs another: 12 V from the supply becomes 5 V for the Arduino and 3.3 V for the sensor. Linear regulators do this simply and quietly, but throw the difference away as heat.'),
      t('Conversores chaveados, como o LM2596 e o MT3608, ligam e desligam um transistor milhares de vezes por segundo e usam uma bobina para trocar de tensão com 80 a 95 % de eficiência. São a escolha para baterias e correntes altas.', 'Switching converters such as the LM2596 and MT3608 switch a transistor thousands of times per second and use a coil to change voltage at 80 to 95 % efficiency. They are the choice for batteries and high currents.'),
      t('Baterias de lítio precisam de carregador próprio, como o TP4056, e de proteção contra descarga profunda. A autonomia é a capacidade em mAh dividida pelo consumo médio em mA, com uma margem para perdas.', 'Lithium batteries need a proper charger such as the TP4056 and protection against deep discharge. Runtime is capacity in mAh divided by average draw in mA, with some margin for losses.'),
    ],
    conceitos: [
      t('Calor do linear: (Vin − Vout) × I.', 'Linear regulator heat: (Vin − Vout) × I.'),
      t('Buck baixa a tensão; boost sobe.', 'Buck steps down; boost steps up.'),
      t('Nunca carregue lítio sem carregador dedicado.', 'Never charge lithium without a dedicated charger.'),
      t('NE555: f = 1,44 / ((R1 + 2R2) × C).', 'NE555: f = 1.44 / ((R1 + 2R2) × C).'),
    ],
    etapas: [
      etapa('energia-regulador', 'ficha', 'regulador', t('Ficha do regulador', 'Regulator sheet'), 7),
      etapa('energia-7805', 'lab', 'lm7805-fonte', t('Quanto esquenta o 7805', 'How hot the 7805 gets'), 20),
      etapa('energia-lm2596', 'placa', 'lm2596', t('Conheça o buck LM2596', 'Meet the LM2596 buck'), 6),
      etapa('energia-555', 'calculadora', 'ne555', t('Calcule o pisca do NE555', 'Calculate the NE555 blink'), 5),
      etapa('energia-555-lab', 'lab', 'ne555-pisca', t('Ajustar o pisca', 'Tune the blinker'), 20),
      etapa('energia-bateria', 'calculadora', 'bateria', t('Autonomia de bateria', 'Battery runtime'), 4),
      etapa('energia-tp4056', 'placa', 'tp4056', t('Conheça o carregador TP4056', 'Meet the TP4056 charger'), 6),
    ],
  },
  {
    id: 'computadores',
    numero: 9,
    titulo: t('Computadores e PCs', 'Computers and PCs'),
    resumo: t('Do Raspberry Pi à placa-mãe ATX: sistema operacional, GPIO e a primeira partida de um PC.', 'From the Raspberry Pi to an ATX motherboard: operating system, GPIO and a PC’s first boot.'),
    aula: [
      t('Um computador de placa única roda Linux, tem memória RAM separada e guarda o sistema num cartão ou SSD. Ele não roda seu código sozinho ao ligar como um microcontrolador: primeiro sobe o sistema, depois o programa.', 'A single-board computer runs Linux, has separate RAM and keeps the system on a card or SSD. It does not run your code alone at power-up like a microcontroller: first the system boots, then the program.'),
      t('O GPIO do Raspberry Pi trabalha em 3,3 V e não tolera 5 V. Bibliotecas como a gpiozero escondem os registradores e deixam ler botões e acender LEDs em poucas linhas de Python.', 'The Raspberry Pi GPIO works at 3.3 V and does not tolerate 5 V. Libraries such as gpiozero hide the registers and let you read buttons and light LEDs in a few lines of Python.'),
      t('Num PC, a placa-mãe liga processador, memória, armazenamento e placas de expansão. Montar na bancada, fora do gabinete, com o mínimo de peças, é a forma mais segura de testar uma primeira partida.', 'In a PC, the motherboard connects processor, memory, storage and expansion cards. Building on the bench, outside the case, with the fewest parts is the safest way to test a first boot.'),
    ],
    conceitos: [
      t('GPIO do Pi: 3,3 V, nunca 5 V.', 'Pi GPIO: 3.3 V, never 5 V.'),
      t('Desligue o Pi pelo sistema antes de tirar a energia.', 'Shut the Pi down from the system before removing power.'),
      t('Memória em dual channel: slots alternados.', 'Dual-channel memory: alternate slots.'),
      t('Pulseira antiestática ao mexer em placas de PC.', 'Wear an antistatic strap when handling PC boards.'),
    ],
    etapas: [
      etapa('computadores-sistema', 'lab', 'pi-sistema', t('Gravar o sistema do Pi', 'Flash the Pi system'), 20),
      etapa('computadores-gpio', 'lab', 'pi-gpio', t('LED e botão com gpiozero', 'LED and button with gpiozero'), 20),
      etapa('computadores-pinagem', 'lab', 'pi-pinagem', t('Mapa dos 40 pinos', 'The 40-pin map'), 10),
      etapa('computadores-cpu', 'lab', 'atx-cpu', t('Processador e cooler', 'CPU and cooler'), 15),
      etapa('computadores-memoria', 'lab', 'atx-memoria', t('Memória em dual channel', 'Dual-channel memory'), 10),
      etapa('computadores-bancada', 'lab', 'atx-bancada', t('Primeira partida na bancada', 'First boot on the bench'), 15),
    ],
  },
];

const MODULOS = new Map(TRILHA.map((m) => [m.id, m]));

export const moduloPorId = (id: string | null | undefined): ModuloTrilha | undefined => (id ? MODULOS.get(id) : undefined);

export const ETAPAS: readonly Etapa[] = TRILHA.flatMap((m) => m.etapas);

const ETAPA = new Map(ETAPAS.map((e) => [e.id, e]));

export const etapaPorId = (id: string): Etapa | undefined => ETAPA.get(id);

export const moduloDaEtapa = (id: string): ModuloTrilha | undefined => TRILHA.find((m) => m.etapas.some((e) => e.id === id));
