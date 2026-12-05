import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }, info) => {
  page.on('pageerror', (erro) => {
    throw erro;
  });
  if (!info.title.includes('boas-vindas')) await page.addInitScript(() => localStorage.setItem('rumo:boas-vindas', '1'));
});

test('abre na ESP32-S3 com bancada, vista 3D e os nove labs', async ({ page }) => {
  await page.goto('./#/esp32-s3');
  await expect(page.locator('.heroi-titulo')).toContainText('ESP32-S3');
  await expect(page.locator('.cartao-parte')).toHaveCount(8);
  await expect(page.locator('#labs .ladrilho')).toHaveCount(9);
  await expect(page.locator('.janela-aba[data-aba="3d"]')).toHaveAttribute('aria-selected', 'true');
  await page.locator('.visor3d').scrollIntoViewIfNeeded();
  await expect(page.locator('.visor3d canvas')).toBeVisible();
  await expect(page.locator('.visor3d-status')).toContainText('esp32-s3.kicad_pcb');
});

test('gira a placa nos três eixos e separa as peças', async ({ page }) => {
  await page.goto('./#/pi5');
  const visor = page.locator('.visor3d');
  await expect(visor).toHaveAttribute('data-pose', '56,0,-24');
  for (const [i, valor] of [[0, '20'], [1, '45'], [2, '90']] as const) {
    await page.locator('.eixo input').nth(i).fill(valor);
  }
  await expect(visor).toHaveAttribute('data-pose', '20,45,90');
  await page.locator('.botao-explodir').click();
  await expect(visor).toHaveAttribute('data-explodido', 'true');
  await visor.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.eixo-valor').nth(2)).toHaveText('100°');
  await expect(visor).toHaveAttribute('data-pose', '20,45,100');
});

test('escolher uma parte acende a peça no 3D e no editor de PCB', async ({ page }) => {
  await page.goto('./#/atx');
  await page.locator('.cartao-parte[data-parte="ram"]').click();
  await expect(page.locator('.cartao-parte[data-parte="ram"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.visor3d')).toHaveAttribute('data-acesa', 'ram');
  await page.locator('.janela-aba[data-aba="pcb"]').click();
  await expect(page.locator('.janela')).toHaveAttribute('data-aba', 'pcb');
  await expect(page.locator('.editor')).toHaveAttribute('data-acesa', 'ram');
  await expect(page.locator('.k-alvo[data-parte="ram"]')).toHaveCount(4);
  await expect(page.locator('.editor-painel')).toContainText('Connector_PCBEdge');
});

test('o editor de PCB liga e desliga camadas', async ({ page }) => {
  await page.goto('./#/esp32-s3');
  await page.locator('.janela-aba[data-aba="pcb"]').click();
  const camada = page.locator('.editor-svg [data-camada="F.Cu"]');
  await expect(camada).toBeVisible();
  await page.locator('.editor-painel').getByRole('checkbox', { name: 'F.Cu', exact: true }).uncheck();
  await expect(camada).toBeHidden();
  await expect(page.locator('.editor-svg .k-pad-tht').first()).toBeAttached();
});

test('o catálogo mostra as 138 placas em sete categorias e abre uma delas', async ({ page }) => {
  await page.goto('./#/placas');
  await expect(page.locator('.cartao-placa')).toHaveCount(138);
  await expect(page.locator('.catalogo-grupo')).toHaveCount(7);
  await page.locator('.cartao-placa[data-placa="gpu"]').click();
  await expect(page).toHaveURL(/#\/gpu$/);
  await expect(page.locator('.aviso-sem-labs')).toBeVisible();
});

test('marcar peças libera labs e os passos ficam salvos', async ({ page }) => {
  await page.goto('./#/esp32-s3');
  await page.locator('.peca-chip[data-peca="rc522"]').click();
  await page.locator('.peca-chip[data-peca="protoboard"]').click();
  await expect(page.locator('.bancada-total strong')).toHaveText('4');
  await page.goto('./#/esp32-s3/ola');
  const caixas = page.locator('.lab-passos input');
  await expect(caixas).toHaveCount(4);
  for (let i = 0; i < 4; i++) await caixas.nth(i).check();
  await expect(page.locator('.lab-cabeca')).toHaveClass(/feito/);
  await page.reload();
  await expect(page.locator('.lab-passos input:checked')).toHaveCount(4);
  await page.goto('./#/esp32-s3');
  await expect(page.locator('#labs .ladrilho.sit-feito')).toHaveCount(1);
  await expect(page.locator('.progresso')).toHaveCount(0);
});

test('o monitor serial responde aos comandos e o LED muda', async ({ page }) => {
  await page.goto('./#/esp32-s3/led-rgb');
  await page.locator('.serial-chips .chip', { hasText: 'sos' }).click();
  await expect(page.locator('.sim-led')).toHaveAttribute('data-modo', 'sos');
  await page.locator('.serial-campo').fill('xyz');
  await page.keyboard.press('Enter');
  await expect(page.locator('.serial-erro').last()).toContainText('xyz');
});

test('a fiação anda fio a fio', async ({ page }) => {
  await page.goto('./#/esp32-s3/rfid-rc522');
  await expect(page.locator('.fiacao-svg .fio')).toHaveCount(7);
  await page.locator('.fiacao-controles .botao').nth(2).click();
  await expect(page.locator('.fiacao-svg .fio')).toHaveCount(1);
  await expect(page.locator('.fiacao-status')).toContainText('SDA');
});

test('busca por lab, troca de idioma e tema pelo teclado', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('./#/esp32-s3');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await page.keyboard.press('Control+k');
  await page.locator('.busca-campo').fill('ponte h');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/l298n/);
  await page.locator('.rodape-texto').click();
  await page.keyboard.press('l');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.keyboard.press('t');
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'claro');
});

test('o painel de ajustes troca tema, paleta e idioma e mantém a escolha', async ({ page }) => {
  await page.goto('./#/esp32-s3');
  const raiz = page.locator('html');
  const ajustes = page.locator('.cabecalho .ajustes > button');
  await expect(raiz).not.toHaveAttribute('data-paleta', /.+/);
  await ajustes.click();
  const painel = page.locator('.ajustes-painel');
  await expect(painel).toBeVisible();
  await expect(painel.locator('.ajustes-paleta')).toHaveCount(4);
  await painel.getByRole('radio', { name: 'Paleta Bento' }).click();
  await expect(raiz).toHaveAttribute('data-paleta', 'bento');
  await painel.getByRole('radio', { name: 'Escuro' }).click();
  await expect(raiz).toHaveAttribute('data-tema', 'escuro');
  await page.keyboard.press('Escape');
  await expect(painel).toBeHidden();
  await expect(ajustes).toHaveAttribute('aria-expanded', 'false');
  await page.locator('.rodape-texto').click();
  await page.keyboard.press('c');
  await expect(raiz).toHaveAttribute('data-paleta', 'sonda');
  await page.reload();
  await expect(raiz).toHaveAttribute('data-paleta', 'sonda');
  await page.locator('.cabecalho .ajustes > button').click();
  await expect(page.locator('.ajustes-paleta[aria-checked="true"]')).toContainText('Sonda');
  await page.locator('.ajustes-painel').getByRole('radio', { name: 'Leve' }).click();
  await expect(page.locator('.ajustes-painel [data-grupo="qualidade"] [aria-checked="true"]')).toHaveText('Leve');
  await expect(page.locator('.vitrine canvas')).toBeVisible();
  await page.locator('.ajustes-painel').getByRole('radio', { name: 'English' }).click();
  await expect(raiz).toHaveAttribute('lang', 'en');
  await expect(page.locator('.cabecalho .nav-link').first()).toHaveText('Boards');
});

test('mostra a marca e o rodapé', async ({ page }) => {
  await page.goto('./#/esp32-s3');
  await expect(page.locator('.marca-nome')).toHaveText('Rumo');
  await expect(page.locator('.heroi-titulo')).toHaveText('ESP32-S3 Labs');
  await expect(page.locator('.rodape-site')).toContainText('Progresso salvo neste navegador');
  await expect(page.locator('.rodape-link')).toHaveAttribute('href', /github\.com/);
  await expect(page.locator('.rodape-nav a')).toHaveCount(4);
});

test('o logo Rumo volta para a página inicial de qualquer lugar', async ({ page }) => {
  await page.goto('./#/placas');
  await page.locator('.cabecalho .marca').click();
  await expect(page).toHaveURL(/#\/esp32-s3$/);
  await expect(page.locator('.heroi-titulo')).toContainText('ESP32-S3');
  await page.goto('./#/uno-r3/uno-blink');
  await page.locator('.cabecalho .marca').click();
  await expect(page).toHaveURL(/#\/esp32-s3$/);
  await page.mouse.wheel(0, 1500);
  await page.locator('.cabecalho .marca').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL(/#\/uno-r3\/uno-blink$/);
});

test('as novas placas abrem com vista 3D e editor de PCB', async ({ page }) => {
  test.slow();
  for (const id of ['pi4', 'tmc2209', 'bme280', 'mt3608', 'teclado-60', 'meio-somador']) {
    await page.goto(`./#/${id}`);
    await page.locator('.visor3d').scrollIntoViewIfNeeded();
    await expect(page.locator('.visor3d canvas')).toBeVisible();
    await expect(page.locator('.visor3d-status')).toContainText(`${id}.kicad_pcb`);
  }
});

test('sem zoom fixo: a vitrine ocupa a tela e o cabeçalho flutua sobre ela', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('./#/esp32-s3');
  await expect(page.locator('html')).toHaveCSS('zoom', '1');
  const cabecalho = page.locator('.cabecalho');
  await expect(cabecalho).toHaveCSS('position', 'fixed');
  await expect(cabecalho).toHaveAttribute('data-rolado', 'false');
  const palco = page.locator('.vitrine .palco3d');
  await expect(palco).toBeVisible();
  const caixa = await palco.boundingBox();
  expect(caixa?.width ?? 0).toBeGreaterThan(1880);
  expect(caixa?.height ?? 0).toBeGreaterThanOrEqual(1000);
  await expect(page.locator('.trilho, .barra-status')).toHaveCount(0);
  await page.mouse.wheel(0, 1400);
  await expect(cabecalho).toHaveAttribute('data-rolado', 'true');
  await expect(page.locator('#visao .kicker')).toContainText('Visão geral');
  await page.goto('./#/bancada');
  await expect(cabecalho).toHaveCSS('position', 'sticky');
  await expect(page.locator('.topo-editorial .recurso')).toHaveCount(3);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.nav-principal')).toBeVisible();
  await expect(page.locator('.cabecalho .nav-link', { hasText: 'Quiz' })).toBeVisible();
});

test('a vitrine 3D troca de vista, mostra rótulos e leva à montagem', async ({ page }) => {
  await page.goto('./#/uno-r3');
  const vitrine = page.locator('.vitrine');
  await expect(vitrine.locator('canvas')).toBeVisible();
  await expect(vitrine.locator('.carrossel-item[aria-current="page"]')).toHaveAttribute('data-placa', 'uno-r3');
  const miniatura = vitrine.locator('.carrossel-item[data-placa="uno-r3"] img.miniatura-img');
  await expect.poll(() => miniatura.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0), { timeout: 20_000 }).toBe(true);
  await vitrine.locator('[data-vista="topo"]').click();
  await expect(vitrine.locator('[data-vista="topo"]')).toHaveAttribute('aria-pressed', 'true');
  await vitrine.getByRole('button', { name: 'Rótulos' }).click();
  await expect(vitrine.locator('.vitrine-rotulos')).toBeVisible();
  await vitrine.getByRole('button', { name: 'Ache a peça' }).click();
  await expect(vitrine.locator('.vitrine-jogo')).toContainText('Rodada 1 de 5');
  await vitrine.locator('.carrossel-item[data-placa="nano"]').click();
  await expect(page).toHaveURL(/#\/nano$/);
  await page.locator('.vitrine-botao.destaque').click();
  await expect(page).toHaveURL(/#\/nano\/montar$/);
});

test('a montagem com solda avança peça a peça até a placa ficar pronta', async ({ page }) => {
  test.slow();
  await page.goto('./#/nodemcu/montar');
  const painel = page.locator('.montagem-painel');
  await expect(painel.locator('.montagem-titulo')).toHaveText('NodeMCU ESP8266 v3');
  const total = await painel.locator('.montagem-item').count();
  expect(total).toBeGreaterThan(3);
  await expect(painel.locator('.montagem-passo')).toHaveAttribute('data-tipo', 'pegar');
  await painel.locator('.montagem-item').nth(1).click();
  await expect(page.locator('.montagem-toast')).toContainText('Siga a ordem');
  await painel.locator('.montagem-item').first().click();
  await expect(painel.locator('.montagem-passo')).toHaveAttribute('data-tipo', 'colocar');
  await painel.locator('.montagem-acao').click();
  await expect(painel.locator('.montagem-passo')).toHaveAttribute('data-tipo', 'soldar');
  for (let n = 1; n <= total; n++) {
    await painel.getByRole('button', { name: 'Colocar a próxima' }).click();
    await expect(painel.locator('.montagem-item.est-soldada')).toHaveCount(n, { timeout: 8000 });
  }
  await expect(painel.locator('.montagem-passo')).toHaveAttribute('data-tipo', 'fim');
  await expect(painel.locator('.montagem-item.est-soldada')).toHaveCount(total);
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#\/nodemcu$/);
});

test('a bancada liga a missão, executa e escreve no Serial', async ({ page }) => {
  await page.goto('./#/bancada/ola-led');
  const bancada = page.locator('.bancada3d');
  await expect(bancada.locator('canvas')).toBeVisible();
  await expect(bancada.locator('.bancada3d-missao')).toContainText('Olá, LED');
  await bancada.getByRole('button', { name: 'Executar' }).click();
  await expect(bancada.locator('.bancada3d-aviso')).toContainText('Faltam 2 ligações');
  await bancada.getByRole('button', { name: 'Ligar para mim' }).click();
  await expect(bancada.locator('.bancada3d-progresso')).toHaveText('2 de 2 ligações feitas');
  await bancada.getByRole('button', { name: 'Executar' }).click();
  await expect(bancada.getByRole('button', { name: 'Parar' })).toBeVisible();
  await bancada.getByRole('tab', { name: 'Serial' }).click();
  await expect(bancada.locator('.bancada3d-serial')).toContainText('D13 HIGH - LED aceso');
  await bancada.getByRole('tab', { name: 'Código' }).click();
  await expect(bancada.locator('.bancada3d-codigo')).toContainText('digitalWrite(LED_PIN, HIGH)');
  await bancada.getByRole('button', { name: 'Parar' }).click();
  await bancada.locator('.bancada3d-missoes').selectOption('dimmer');
  await expect(page).toHaveURL(/#\/bancada\/dimmer$/);
  await expect(bancada.locator('.bancada3d-controle')).toHaveCount(1);
  await page.reload();
  await expect(bancada.locator('.bancada3d-missao')).toContainText('Dimmer');
});

test('o quiz corrige a resposta e a comparação lado a lado troca as placas', async ({ page }) => {
  await page.goto('./#/quiz');
  await expect(page.locator('.quiz-opcao').first()).toBeVisible();
  await page.locator('.quiz-opcao').first().click();
  await expect(page.locator('.quiz-explica')).toBeVisible();
  await expect(page.locator('.quiz-opcao.certa')).toHaveCount(1);
  await page.locator('.cabecalho .nav-link', { hasText: 'Comparar' }).click();
  await page.goto('./#/comparar/uno-r3/esp32-s3');
  await expect(page.locator('.comparar-coluna').first()).toHaveAttribute('data-placa', 'uno-r3');
  await expect(page.locator('.comparar-tabela tr.difere').first()).toBeVisible();
  await page.locator('.comparar-trocar').click();
  await expect(page).toHaveURL(/#\/comparar\/esp32-s3\/uno-r3$/);
});


test('a vitrine troca de placa no mesmo palco 3D, sem recriar a cena', async ({ page }) => {
  await page.goto('./#/uno-r3');
  await expect(page.locator('.vitrine canvas')).toBeVisible();
  await page.evaluate(() => {
    (window as unknown as { __tela?: Element | null }).__tela = document.querySelector('.vitrine canvas');
  });
  await page.locator('.vitrine .carrossel-item[data-placa="nano"]').click();
  await expect(page).toHaveURL(/#\/nano$/);
  await expect(page.locator('.vitrine')).toHaveAttribute('data-placa', 'nano');
  await expect(page.locator('.vitrine .vitrine-botao.destaque')).toHaveAttribute('href', '#/nano/montar');
  expect(await page.evaluate(() => (window as unknown as { __tela?: Element | null }).__tela === document.querySelector('.vitrine canvas'))).toBe(true);
});

test('o menu Lição abre o primeiro lab da placa atual', async ({ page }) => {
  await page.goto('./#/uno-r3');
  await page.locator('.cabecalho .nav-link', { hasText: 'Lição' }).click();
  await expect(page).toHaveURL(/#\/uno-r3\/[a-z0-9-]+$/);
  await expect(page.locator('.cabecalho .nav-link', { hasText: 'Lição' })).toHaveAttribute('aria-current', 'page');
});

test('a trilha de estudo marca etapas, avisa e lembra onde parou', async ({ page }) => {
  await page.goto('./#/estudo');
  await expect(page.locator('.modulo-cartao')).toHaveCount(9);
  await expect(page.locator('.estudo-continuar')).toContainText('O que é tensão');
  await page.locator('.modulo-cartao').first().click();
  await expect(page).toHaveURL(/#\/estudo\/fundamentos$/);
  await expect(page.locator('.modulo-aula p')).toHaveCount(3);
  const primeira = page.locator('.etapa-marca').first();
  await primeira.click();
  await expect(primeira).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.aviso')).toContainText('Etapa concluída');
  await page.reload();
  await expect(page.locator('.etapa-marca').first()).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.voltar').click();
  await expect(page.locator('.estudo-progresso')).toContainText('1 de 65 etapas');
  await expect(page.locator('.estudo-continuar')).toContainText('O que é corrente');
});

test('a ficha do resistor mostra símbolo, peça em 3D, fórmula e abre a calculadora', async ({ page }) => {
  await page.goto('./#/componentes');
  await expect(page.locator('.ficha-cartao')).toHaveCount(14);
  await page.locator('.ficha-cartao').first().click();
  await expect(page).toHaveURL(/#\/componentes\/resistor$/);
  await expect(page.locator('.ficha-simbolo svg')).toBeVisible();
  await expect(page.locator('.peca3d canvas')).toBeVisible();
  await page.locator('.ficha-formula').scrollIntoViewIfNeeded();
  await expect(page.locator('.ficha-formula-expressao')).toHaveText('V = R × I');
  await page.locator('.ficha-formula .botao').click();
  await expect(page).toHaveURL(/#\/calculadoras\/cores$/);
  await expect(page.locator('#calc-cores')).toBeVisible();
});

test('as calculadoras respondem: LED, lei de Ohm e código de cores', async ({ page }) => {
  await page.goto('./#/calculadoras/led');
  await expect(page.locator('#calc-led .calc-destaque')).toContainText('220 Ω');
  const ohm = page.locator('#calc-ohm');
  await ohm.locator('.calc-entrada').nth(0).fill('12');
  await ohm.locator('.calc-entrada').nth(1).fill('30');
  await expect(ohm.locator('.calc-destaque')).toHaveText('400 Ω');
  const cores = page.locator('#calc-cores');
  await cores.locator('input.calc-entrada').fill('4k7');
  await expect(cores.locator('.calc-destaque')).toHaveText('4,7 kΩ');
  await expect(cores.locator('.calc-faixa')).toHaveCount(4);
  await page.locator('#calc-capacitor .calc-entrada').fill('473');
  await expect(page.locator('#calc-capacitor .calc-destaque')).toHaveText('47 nF');
});

test('o glossário filtra termos e leva às fichas e à busca', async ({ page }) => {
  await page.goto('./#/glossario');
  const total = await page.locator('.termo').count();
  expect(total).toBeGreaterThanOrEqual(80);
  await page.locator('.glossario-filtro').fill('dropout');
  await expect(page.locator('.termo')).toHaveCount(1);
  await page.locator('.termo .termo-ficha').click();
  await expect(page).toHaveURL(/#\/componentes\/regulador$/);
  await page.keyboard.press('/');
  await page.locator('.busca-campo').fill('capacitor');
  await expect(page.locator('.busca-tipo.tipo-ficha').first()).toBeVisible();
});

test('a placa 74HC595 abre com o lab novo de registrador', async ({ page }) => {
  await page.goto('./#/hc595/hc595-leds');
  await expect(page.locator('.lab-titulo')).toHaveText('Oito LEDs com três fios');
  await page.goto('./#/teclado-4x4');
  await expect(page.locator('#labs .ladrilho')).toHaveCount(1);
});

test('o cartão de boas-vindas aparece uma vez e leva ao estudo', async ({ page }) => {
  await page.goto('./#/esp32-s3');
  const cartao = page.locator('.boas-vindas');
  await expect(cartao).toBeVisible({ timeout: 6000 });
  await cartao.locator('.boas-vindas-caminho').first().click();
  await expect(page).toHaveURL(/#\/estudo$/);
  await page.goto('./#/esp32-s3');
  await page.waitForTimeout(2000);
  await expect(cartao).toBeHidden();
});
