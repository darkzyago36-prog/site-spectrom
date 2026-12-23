import { FormEvent, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import { CartItem, Product } from '../types';
import { formatarPreco, validarNickMinecraft } from '../utils/pix';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  products: Product[];
  onClose: () => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: (nick: string) => void;
  onOpenOrders: () => void;
}

export function CartDrawer({
  open,
  items,
  products,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onOpenOrders,
}: CartDrawerProps) {
  const [nick, setNick] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  if (!open) return null;

  const detalhes = items
    .map((item) => {
      const produto = products.find((p) => p.id === item.id);
      if (!produto) return null;
      return {
        ...item,
        produto,
        subtotal: produto.preco * item.quantidade,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const total = detalhes.reduce((acc, item) => acc + item.subtotal, 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!detalhes.length) {
      setErro('Seu carrinho está vazio.');
      return;
    }
    const nickLimpo = nick.trim();
    if (!validarNickMinecraft(nickLimpo)) {
      setErro('Use um nick Minecraft válido: 3 a 16 caracteres (letras, números ou _).');
      return;
    }
    setErro(null);
    onCheckout(nickLimpo);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="glass-modal flex h-full w-full max-w-md flex-col border-l border-[#514255]/60 shadow-2xl shadow-black/70"
      >
        <div className="flex items-center justify-between border-b border-[#514255]/45 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#ecb2ff]" aria-hidden="true" />
            <h2
              id="cart-drawer-title"
              className="font-display text-lg font-bold text-[#e4e1e6]"
            >
              Seu carrinho
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar carrinho"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#d4c0d7] transition-colors hover:bg-[#2a2a2d] hover:text-[#e4e1e6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {detalhes.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#514255]/50 bg-[#1f1f22]">
                <ShoppingBag className="h-6 w-6 text-[#9d8ba0]" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-lg font-bold text-[#e4e1e6]">
                Carrinho vazio
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#d4c0d7]">
                Escolha um benefício disponível na loja para gerar seu pagamento via Pix.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex h-10 items-center rounded-lg border border-[#514255]/70 px-5 text-sm font-semibold text-[#e4e1e6] transition-colors hover:bg-[#2a2a2d]"
              >
                Continuar explorando
              </button>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {detalhes.map(({ id, quantidade, produto, subtotal }) => (
                <li
                  key={id}
                  className="flex gap-3.5 rounded-xl border border-[#514255]/40 bg-[#1f1f22]/75 p-3"
                >
                  <img
                    src={produto.imagem}
                    alt={produto.nome}
                    referrerPolicy="no-referrer"
                    className="h-16 w-24 shrink-0 rounded-lg object-cover bg-[#131316]"
                  />

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-[#e4e1e6]">
                          {produto.nome}
                        </p>
                        <p className="text-xs tabular-nums text-[#9d8ba0]">
                          {formatarPreco(produto.preco)} cada
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(id)}
                        aria-label={`Remover ${produto.nome}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#9d8ba0] transition-colors hover:bg-[#93000a]/30 hover:text-[#ffb4ab] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex h-8 items-center rounded-md border border-[#514255]/60 bg-[#131316]/80">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(id, -1)}
                          aria-label={`Diminuir quantidade de ${produto.nome}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#e4e1e6] transition-colors hover:text-[#ecb2ff]"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[1.75rem] text-center text-xs font-semibold tabular-nums text-[#e4e1e6]">
                          {quantidade}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(id, 1)}
                          disabled={quantidade >= STORE_CONFIG.limiteQuantidadePorItem}
                          aria-label={`Aumentar quantidade de ${produto.nome}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#e4e1e6] transition-colors hover:text-[#ecb2ff] disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-sm font-bold tabular-nums text-[#e4e1e6]">
                        {formatarPreco(subtotal)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-[#514255]/45 bg-[#131316]/80 px-6 py-5"
        >
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm font-medium text-[#d4c0d7]">Total do pedido</span>
            <span className="font-display text-2xl font-extrabold tabular-nums text-[#e4e1e6]">
              {formatarPreco(total)}
            </span>
          </div>

          {detalhes.length > 0 && (
            <div className="mt-4">
              <label
                htmlFor="minecraft-nick-input"
                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#d4c0d7]"
              >
                Seu nick do Minecraft
              </label>
              <input
                id="minecraft-nick-input"
                type="text"
                maxLength={16}
                autoComplete="off"
                value={nick}
                onChange={(e) => {
                  setNick(e.target.value);
                  if (erro) setErro(null);
                }}
                placeholder="Ex.: Steve_BR"
                className="mt-2 h-11 w-full rounded-lg border border-[#514255]/70 bg-[#1f1f22] px-3.5 text-sm text-[#e4e1e6] placeholder:text-[#9d8ba0]/70 focus:border-[#00dbe9] focus:outline-none focus:ring-2 focus:ring-[#00dbe9]/30"
              />
              {erro && (
                <p role="alert" className="mt-2 text-xs font-medium text-[#ffb4ab]">
                  {erro}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={detalhes.length === 0}
            className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#bd00ff] px-5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#a600e0] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#2a2a2d] disabled:text-[#9d8ba0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9]"
          >
            Finalizar pedido e gerar Pix
          </button>

          <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#9d8ba0]">
            <span>Conferência pela equipe</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenOrders();
              }}
              className="font-medium text-[#ecb2ff] transition-colors hover:text-white underline-offset-4 hover:underline"
            >
              Ver meus pedidos
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
