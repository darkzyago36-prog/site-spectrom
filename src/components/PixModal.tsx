import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import { Order } from '../types';
import { formatarPreco } from '../utils/pix';

interface PixModalProps {
  order: Order | null;
  onClose: () => void;
}

export function PixModal({ order, onClose }: PixModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    setCopiado(false);
    setQrDataUrl(null);
    setQrError(null);
    if (!order) return;

    let active = true;
    QRCode.toDataURL(order.pixCodigo, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0e0e11',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrError('Não foi possível gerar a imagem do QR Code.');
      });

    return () => {
      active = false;
    };
  }, [order]);

  if (!order) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.pixCodigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = order.pixCodigo;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pix-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-modal relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#514255]/60 p-6 shadow-2xl shadow-black/75 sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar pagamento Pix"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#d4c0d7] transition-colors hover:bg-[#2a2a2d] hover:text-[#e4e1e6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#00dbe9]">
          Pagamento Pix
        </p>
        <h2
          id="pix-modal-title"
          className="mt-1 font-display text-2xl font-extrabold text-[#e4e1e6]"
        >
          Pedido {order.id}
        </h2>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#d4c0d7]">
          <span>Nick: {order.nick}</span>
          <span aria-hidden="true" className="text-[#9d8ba0]">·</span>
          <span>Recebedor: {STORE_CONFIG.pixRecebedor} ({STORE_CONFIG.pixCidade})</span>
        </div>

        <div className="mt-5 flex flex-col items-center rounded-xl border border-[#514255]/45 bg-[#131316]/80 p-5">
          <span className="font-display text-3xl font-extrabold tabular-nums text-[#e4e1e6]">
            {formatarPreco(order.total)}
          </span>

          <div className="mt-4 flex h-[208px] w-[208px] items-center justify-center rounded-xl bg-white p-2 shadow-inner">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code Pix do pedido ${order.id}`}
                className="h-full w-full rounded-md"
              />
            ) : qrError ? (
              <p className="px-3 text-center text-xs font-medium text-[#690005]">
                {qrError}
              </p>
            ) : (
              <span className="text-xs font-medium text-[#303033]">
                Gerando QR Code...
              </span>
            )}
          </div>

          <p className="mt-3 text-center text-xs text-[#d4c0d7]">
            Escaneie o QR Code com o aplicativo do seu banco ou copie o código abaixo.
          </p>
        </div>

        <div className="mt-4">
          <label
            htmlFor="pix-copy-code"
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#d4c0d7]"
          >
            Pix copia e cola
          </label>
          <textarea
            id="pix-copy-code"
            readOnly
            rows={3}
            value={order.pixCodigo}
            onFocus={(e) => e.currentTarget.select()}
            className="mt-2 w-full resize-none rounded-lg border border-[#514255]/65 bg-[#0e0e11] p-3 font-mono text-[11px] leading-relaxed text-[#e4e1e6] focus:border-[#00dbe9] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={`mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] ${
            copiado
              ? 'bg-[#00838b] text-white'
              : 'bg-[#bd00ff] text-white hover:bg-[#a600e0]'
          }`}
        >
          {copiado ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Código Pix copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Copiar código Pix</span>
            </>
          )}
        </button>

        <div className="mt-4 flex flex-col gap-2 border-t border-[#514255]/40 pt-4 text-xs text-[#9d8ba0]">
          <p className="leading-relaxed">
            O pagamento é conferido manualmente pela equipe Spectrom SMP. Envie o
            comprovante e o número do pedido no Discord caso precise agilizar a entrega.
          </p>
          <a
            href={STORE_CONFIG.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-[#00dbe9] hover:underline underline-offset-4 w-fit"
          >
            <span>Abrir Discord do servidor</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
