import { QrCode, Receipt, X } from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { formatarPreco } from '../utils/pix';

interface OrdersModalProps {
  open: boolean;
  orders: Order[];
  onClose: () => void;
  onOpenPix: (order: Order) => void;
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  'AGUARDANDO PAGAMENTO': 'text-[#ffb1c3]',
  PAGO: 'text-[#00dbe9]',
  CANCELADO: 'text-[#ffb4ab]',
};

export function OrdersModal({
  open,
  orders,
  onClose,
  onOpenPix,
}: OrdersModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="orders-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-modal relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#514255]/60 shadow-2xl shadow-black/75"
      >
        <div className="flex items-center justify-between border-b border-[#514255]/45 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Receipt className="h-5 w-5 text-[#ecb2ff]" aria-hidden="true" />
            <h2
              id="orders-modal-title"
              className="font-display text-lg font-bold text-[#e4e1e6]"
            >
              Meus pedidos
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar meus pedidos"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#d4c0d7] transition-colors hover:bg-[#2a2a2d] hover:text-[#e4e1e6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Receipt className="h-10 w-10 text-[#9d8ba0]" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-bold text-[#e4e1e6]">
                Nenhum pedido registrado neste navegador
              </p>
              <p className="mt-1.5 max-w-sm text-sm text-[#d4c0d7]">
                Quando você finalizar uma compra, o pedido e o código Pix ficarão salvos
                aqui para consulta rápida.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3.5">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="rounded-xl border border-[#514255]/45 bg-[#1f1f22]/70 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                        <span className="font-display text-base font-bold text-[#e4e1e6] tabular-nums">
                          {order.id}
                        </span>
                        <span aria-hidden="true" className="text-[#9d8ba0]">·</span>
                        <span className={STATUS_STYLE[order.status]}>{order.status}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#9d8ba0]">
                        {order.data} · Nick: {order.nick}
                      </p>
                    </div>

                    <span className="font-display text-lg font-bold tabular-nums text-[#e4e1e6]">
                      {formatarPreco(order.total)}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[#d4c0d7]">
                    {order.itens
                      .map((item) => `${item.nome} x${item.quantidade}`)
                      .join(', ')}
                  </p>

                  {order.status === 'AGUARDANDO PAGAMENTO' && (
                    <div className="mt-3 flex justify-end border-t border-[#514255]/35 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenPix(order);
                        }}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#00dbe9]/60 bg-[#00838b]/20 px-4 text-xs font-semibold text-[#00dbe9] transition-colors hover:bg-[#00838b]/35"
                      >
                        <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Abrir QR Code Pix</span>
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
