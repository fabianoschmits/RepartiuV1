function emvField(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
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

function asciiClean(input: string, maxLen: number): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function buildPixPayload(params: {
  key: string;
  name: string;
  city?: string;
  amountCents?: number;
  txid?: string;
}): string {
  const key = params.key.trim();
  if (!key) throw new Error('Chave Pix obrigatória');

  const merchantAccount =
    emvField('00', 'br.gov.bcb.pix') + emvField('01', key.slice(0, 77));

  const name = asciiClean(params.name || 'REPARTIU', 25) || 'REPARTIU';
  const city = asciiClean(params.city || 'BRASIL', 15) || 'BRASIL';
  const txid = asciiClean(params.txid || '***', 25).replace(/\s+/g, '') || '***';

  let payload =
    emvField('00', '01') +
    emvField('26', merchantAccount) +
    emvField('52', '0000') +
    emvField('53', '986');

  if (params.amountCents && params.amountCents > 0) {
    payload += emvField('54', (params.amountCents / 100).toFixed(2));
  }

  payload +=
    emvField('58', 'BR') +
    emvField('59', name) +
    emvField('60', city) +
    emvField('62', emvField('05', txid)) +
    '6304';

  return payload + crc16Ccitt(payload);
}
