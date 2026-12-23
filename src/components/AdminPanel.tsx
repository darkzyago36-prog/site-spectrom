import { useState } from 'react';
import { ExternalLink, Shield, X } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import { Order, OrderStatus, Product } from '../types';
import { formatarPreco } from '../utils/pix';

interface AdminPanelProps {
  open: boolean;
  products: Product[];
  orders: Order[];
  onClose: () => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
}

const STATUS_OPTIONS: OrderStatus[] = [
  'AGUARDANDO PAGAMENTO',
  'PAGO',
  'CANCELADO',
];

export function AdminPanel({
  open,
  products,
  orders,
  onClose,
  onUpdateStatus,
}: AdminPanelProps) {
  const [filtro, setFiltro] = useState<'TODOS' | OrderStatus>('TODOS');

  if (!open) return null;

  const disponiveis = products.filter((p) => p.preco > 0).length;
  const pendentes = orders.filter((o) => o.status === 'AGUARDANDO PAGAMENTO').length;
  const faturamentoPago = orders
    .filter((o) => o.status === 'PAGO')
    .reduce((acc, o) => acc + o.total, 0);

  const filtrados =
    filtro === 'TODOS' ? orders : orders.filter((o) => o.status === filtro);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-modal flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#514255]/65 shadow-2xl shadow-black/80"
      >
        <div className="flex items-center justify-between border-b border-[#514255]/45 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[#ecb2ff]" aria-hidden="true" />
            <h2
              id="admin-panel-title"
              className="font-display text-lg font-bold text-[#e4e1e6]"
            >
              Painel administrativo
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel administrativo"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#d4c0d7] transition-colors hover:bg-[#2a2a2d] hover:text-[#e4e1e6]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#514255]/40 bg-[#1f1f22]/70 p-4">
              <p className="text-xs font-medium text-[#9d8ba0]">Produtos cadastrados</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#e4e1e6]">
                {products.length}
              </p>
            </div>
            <div className="rounded-xl border border-[#514255]/40 bg-[#1f1f22]/70 p-4">
              <p className="text-xs font-medium text-[#9d8ba0]">Itens disponíveis</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#00dbe9]">
                {disponiveis}
              </p>
            </div>
            <div className="rounded-xl border border-[#514255]/40 bg-[#1f1f22]/70 p-4">
              <p className="text-xs font-medium text-[#9d8ba0]">Aguardando Pix</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#ffb1c3]">
                {pendentes}
              </p>
            </div>
            <div className="rounded-xl border border-[#514255]/40 bg-[#1f1f22]/70 p-4">
              <p className="text-xs font-medium text-[#9d8ba0]">Receita confirmada</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#e4e1e6]">
                {formatarPreco(faturamentoPago)}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-base font-bold text-[#e4e1e6]">
              Pedidos salvos neste navegador
            </h3>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#131316] p-1 border border-[#514255]/40">
              {(['TODOS', ...STATUS_OPTIONS] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFiltro(status)}
                  className={`rounded-md px-3 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    filtro === status
                      ? 'bg-[#2a2a2d] text-[#e4e1e6]'
                      : 'text-[#9d8ba0] hover:text-[#e4e1e6]'
                  }`}
                >
                  {status === 'TODOS'
                    ? 'Todos'
                    : status === 'AGUARDANDO PAGAMENTO'
                    ? 'Pendentes'
                    : status === 'PAGO'
                    ? 'Pagos'
                    : 'Cancelados'}
                </button>
              ))}
            </div>
          </div>

          {filtrados.length === 0 ? (
            <div className="mt-4 rounded-xl border border-[#514255]/40 bg-[#131316]/60 px-6 py-10 text-center">
              <p className="text-sm text-[#d4c0d7]">
                Nenhum pedido encontrado para este filtro.
              </p>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-xl border border-[#514255]/40">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead className="bg-[#131316]/90 text-xs font-semibold uppercase tracking-[0.06em] text-[#9d8ba0]">
                  <tr>
                    <th className="px-4 py-3">Pedido</th>
                    <th className="px-4 py-3">Nick</th>
                    <th className="px-4 py-3">Itens</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#514255]/35 bg-[#1f1f22]/60">
                  {filtrados.map((order) => (
                    <tr key={order.id} className="align-middle">
                      <td className="px-4 py-3">
                        <span className="block font-semibold tabular-nums text-[#e4e1e6]">
                          {order.id}
                        </span>
                        <span className="text-xs text-[#9d8ba0]">{order.data}</span>
                      </td>
                      <td className="px-4 py-3 font-medium text-[#e4e1e6]">
                        {order.nick}
                      </td>
                      <td className="px-4 py-3 text-[#d4c0d7]">
                        {order.itens
                          .map((i) => `${i.nome} x${i.quantidade}`)
                          .join(', ')}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums text-[#e4e1e6]">
                        {formatarPreco(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Status do pedido ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            onUpdateStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="h-9 rounded-lg border border-[#514255]/70 bg-[#131316] px-2.5 text-xs font-semibold text-[#e4e1e6] focus:border-[#00dbe9] focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#514255]/35 pt-4 text-xs text-[#9d8ba0]">
            <span>Atalho: Insert para abrir · Esc para fechar</span>
            <a
              href={STORE_CONFIG.appsScriptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#ecb2ff] hover:text-white hover:underline underline-offset-4"
            >
              <span>Abrir implantação Apps Script</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
