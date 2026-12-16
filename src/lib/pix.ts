/**
 * Gerador de Payload Pix (BR Code EMV QRCPS-MPM) com CRC16-CCITT (0xFFFF).
 * Permite gerar código Copia e Cola válido para qualquer app bancário brasileiro.
 */

function emvField(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

function sanitizeText(text: string, maxLen: number): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .trim()
    .slice(0, maxLen)
    .toUpperCase();
}

function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function generatePixPayload(params: {
  key: string;
  merchantName: string;
  merchantCity: string;
  amount?: number;
  txid?: string;
  description?: string;
}): string {
  const key = params.key.trim();
  if (!key) return '';

  const gui = emvField('00', 'br.gov.bcb.pix');
  const keyField = emvField('01', key);
  const descField = params.description
    ? emvField('02', sanitizeText(params.description, 25))
    : '';
  const merchantAccountInfo = emvField('26', `${gui}${keyField}${descField}`);

  const name = sanitizeText(params.merchantName || 'LAVA A JATO TA NOVO', 25) || 'TA NOVO';
  const city = sanitizeText(params.merchantCity || 'RIO DE JANEIRO', 15) || 'BRASIL';
  const txid = (params.txid || 'TANOVO01').replace(/[^a-zA-Z0-9]/g, '').slice(0, 25) || '***';

  const parts = [
    emvField('00', '01'),
    merchantAccountInfo,
    emvField('52', '0000'),
    emvField('53', '986'),
  ];

  if (params.amount && params.amount > 0) {
    parts.push(emvField('54', params.amount.toFixed(2)));
  }

  parts.push(
    emvField('58', 'BR'),
    emvField('59', name),
    emvField('60', city),
    emvField('62', emvField('05', txid)),
    '6304'
  );

  const base = parts.join('');
  return `${base}${crc16Ccitt(base)}`;
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
