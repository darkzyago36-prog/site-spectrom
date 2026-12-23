import { STORE_CONFIG } from '../data/catalog';

function campoPix(id: string, valor: string): string {
  const texto = String(valor);
  return id + String(texto.length).padStart(2, '0') + texto;
}

function crc16(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ 0x1021;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function gerarCodigoPix(valor: number): string {
  const chave = STORE_CONFIG.pixChave.trim();
  const contaPix = campoPix('00', 'br.gov.bcb.pix') + campoPix('01', chave);
  const dadosConta = campoPix('26', contaPix);
  const adicional = campoPix('62', campoPix('05', '***'));

  const payload =
    campoPix('00', '01') +
    campoPix('01', '11') +
    dadosConta +
    campoPix('52', '0000') +
    campoPix('53', '986') +
    campoPix('54', Number(valor).toFixed(2)) +
    campoPix('58', 'BR') +
    campoPix('59', STORE_CONFIG.pixRecebedor) +
    campoPix('60', STORE_CONFIG.pixCidade) +
    adicional +
    '6304';

  return payload + crc16(payload);
}

export function formatarPreco(valor: number): string {
  return Number(valor).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function validarNickMinecraft(nick: string): boolean {
  return /^[a-zA-Z0-9_]{3,16}$/.test(nick.trim());
}

export function gerarIdPedido(): string {
  const random = Math.floor(1000 + Math.random() * 9000);
  const tail = Date.now().toString(36).slice(-3).toUpperCase();
  return `SMP-${tail}${random}`;
}
