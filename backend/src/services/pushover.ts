/**
 * Pushover notification service.
 * Sends non-blocking notifications — failures are logged but never throw.
 */

const PUSHOVER_API_URL = 'https://api.pushover.net/1/messages.json';
const API_TOKEN = process.env.PUSHOVER_API_TOKEN;
const USER_KEY = process.env.PUSHOVER_USER_KEY;

interface SendOptions {
 title: string;
 message: string;
 sound?: string;
}

// ---------------------------------------------------------------------------
// Frases aleatórias
// ---------------------------------------------------------------------------

const PENDING_PHRASES = [
 'Grana a caminho!',
 'Só falta pagar!',
 'Cheirinho de dinheiro!',
 'Quase no bolso!',
 'Será que vem?',
 'Tem dinheiro vindo aí!',
 'O caixa tá esquentando!',
 'Mais uma no radar!',
 'O cliente tá no gatilho!',
 'Aguardando a boa notícia!',
 'O dinheiro tá chegando!',
 'Bora fechar essa!',
 'Mais uma engatilhada!',
 'O caixa tá de olho!',
 'Falta pouco, patrão!',
 'Vem coisa boa aí!',
 'O jogo começou!',
 'A máquina tá aquecendo!',
 'Mais uma oportunidade!',
 'Já sentimos o cheiro!',
 'O bolso tá esperando!',
 'Tá quase faturado!',
 'O próximo passo é pagar!',
 'Dinheiro no horizonte!',
 'A operação tá girando!',
 'O cliente chegou!',
 'Aguardando o dinheiro!',
 'Mais uma encaminhada!',
 'O caixa tá na expectativa!',
 'Que venha a aprovação!',
];

const APPROVED_PHRASES = [
 'Mais uma pra conta!',
 'Faturou, patrão!',
 'A máquina não para!',
 'Dinheiro no bolso!',
 'Caiu na conta!',
 'O pai tá on!',
 'Pra cima, chefe!',
 'Mais um dia de glória!',
 'O caixa agradece!',
 'O dinheiro não dorme!',
 'Trabalhando em silêncio!',
 'Faz o pix, gringo!',
 'Mais uma pro patrimônio!',
 'Segue o baile!',
 'O foguete não tem ré!',
 'O caixa sorriu!',
 'A operação tá voando!',
 'Mais uma no bolso!',
 'O corre tá pagando!',
 'Hoje tem faturamento!',
 'O jogo tá virando!',
 'O trabalho dá resultado!',
 'O patrimônio agradece!',
 'O caixa tá bonito!',
 'Dinheiro fazendo dinheiro!',
 'A meta tá mais perto!',
 'Mais uma missão cumprida!',
 'O império não para!',
 'O resultado chegou!',
 'Enquanto uns dormem...',
];

function randomPhrase(pool: string[]): string {
 return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Format USD value in Brazilian locale: US$ 250,00
 */
function formatBRL(value: number): string {
 return new Intl.NumberFormat('pt-BR', {
 style: 'currency',
 currency: 'USD',
 minimumFractionDigits: 2,
 maximumFractionDigits: 2,
 })
 .format(value)
 .replace('US$', 'US$');
}

/**
 * Send a Pushover notification. Fire-and-forget: errors are caught and logged.
 */
export async function sendPushover(opts: SendOptions): Promise<void> {
 if (!API_TOKEN || !USER_KEY) {
 console.warn('[pushover] Not configured — skipping notification:', opts.title);
 return;
 }

 try {
 const params = new URLSearchParams({
 token: API_TOKEN,
 user: USER_KEY,
 title: opts.title,
 message: opts.message,
 });
 if (opts.sound) params.set('sound', opts.sound);

 const res = await fetch(PUSHOVER_API_URL, {
 method: 'POST',
 headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
 body: params.toString(),
 signal: AbortSignal.timeout(10_000),
 });

 if (!res.ok) {
 const body = await res.text().catch(() => '');
 console.error(`[pushover] API error ${res.status}: ${body}`);
 }
 } catch (err) {
 console.error('[pushover] Failed to send notification:', (err as Error).message);
 }
}

// ---------------------------------------------------------------------------
// Domain-specific notification helpers
// ---------------------------------------------------------------------------

export function notifyPaymentCreated(params: {
 priceAmount: number;
 payCurrency: string;
}): void {
 const currency = params.payCurrency.toUpperCase();
 const phrase = randomPhrase(PENDING_PHRASES);
 const message = `${formatBRL(params.priceAmount)} • ${currency} • ${phrase}`;

 // Fire-and-forget — do not await
 sendPushover({
 title: '🟡 Nova Transação — Pendente',
 message,
 sound: 'pushover',
 });
}

export function notifyPaymentFinished(params: {
 priceAmount: number;
 payCurrency: string;
}): void {
 const currency = params.payCurrency.toUpperCase();
 const phrase = randomPhrase(APPROVED_PHRASES);
 const message = `${formatBRL(params.priceAmount)} • ${currency} • ${phrase}`;

 // Fire-and-forget — do not await
 sendPushover({
 title: '🟢 Nova Transação — Aprovada',
 message,
 sound: 'cashregister',
 });
}