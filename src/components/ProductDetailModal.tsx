import { useEffect, useState } from 'react';
import { Minus, Package, Plus, ShoppingBag, X } from 'lucide-react';
import { STORE_CONFIG } from '../data/catalog';
import { Product } from '../types';
import { formatarPreco } from '../utils/pix';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddMultiple: (product: Product, quantidade: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddMultiple,
}: ProductDetailModalProps) {
  const [quantidade, setQuantidade] = useState(1);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setQuantidade(1);
    setImgError(false);
  }, [product]);

  if (!product) return null;

  const disponivel = product.preco > 0;
  const subtotal = product.preco * quantidade;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-modal relative w-full max-w-2xl overflow-hidden rounded-2xl border border-[#514255]/60 shadow-2xl shadow-black/70"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#514255]/60 bg-[#131316]/80 text-[#e4e1e6] transition-colors hover:bg-[#2a2a2d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="relative aspect-video w-full bg-[#0e0e11]">
          {!imgError ? (
            <img
              src={product.imagem}
              alt={`Arte de ${product.nome}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#281235] to-[#131316]">
              <Package className="h-12 w-12 text-[#ecb2ff]" aria-hidden="true" />
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1b1b1e] via-transparent to-transparent"
          />
        </div>

        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#d4c0d7]">
            <span className="uppercase tracking-[0.08em]">{product.categoriaNome}</span>
            <span aria-hidden="true" className="text-[#9d8ba0]">·</span>
            <span className={disponivel ? 'text-[#00dbe9]' : 'text-[#9d8ba0]'}>
              {disponivel ? 'Disponível' : 'Em breve'}
            </span>
            {product.destaque && (
              <>
                <span aria-hidden="true" className="text-[#9d8ba0]">·</span>
                <span className="text-[#ffb1c3]">{product.destaque}</span>
              </>
            )}
          </div>

          <h2
            id="detail-modal-title"
            className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#e4e1e6]"
          >
            {product.nome}
          </h2>

          <p className="mt-3 text-base leading-relaxed text-[#d4c0d7]">
            {product.descricao}
          </p>

          <p className="mt-4 text-sm text-[#9d8ba0]">
            A entrega é realizada pela equipe do Spectrom SMP no seu nick do Minecraft
            após confirmação do pagamento via Pix.
          </p>

          <div className="mt-6 flex flex-col gap-4 border-t border-[#514255]/40 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="block text-xs font-medium uppercase tracking-[0.08em] text-[#9d8ba0]">
                {disponivel ? 'Total selecionado' : 'Status'}
              </span>
              <span className="mt-0.5 block font-display text-2xl font-bold tabular-nums text-[#e4e1e6]">
                {disponivel ? formatarPreco(subtotal) : 'Em breve'}
              </span>
            </div>

            {disponivel ? (
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex h-11 items-center rounded-lg border border-[#514255]/60 bg-[#131316]/70">
                  <button
                    type="button"
                    onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
                    aria-label="Diminuir quantidade"
                    className="inline-flex h-11 w-10 items-center justify-center text-[#e4e1e6] transition-colors hover:text-[#ecb2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] rounded-l-lg"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-[2.25rem] text-center text-sm font-semibold tabular-nums text-[#e4e1e6]">
                    {quantidade}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantidade((q) =>
                        Math.min(STORE_CONFIG.limiteQuantidadePorItem, q + 1)
                      )
                    }
                    aria-label="Aumentar quantidade"
                    className="inline-flex h-11 w-10 items-center justify-center text-[#e4e1e6] transition-colors hover:text-[#ecb2ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] rounded-r-lg"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddMultiple(product, quantidade);
                    onClose();
                  }}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#bd00ff] px-5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#a600e0] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9]"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>Adicionar ao carrinho</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-[#514255]/60 px-5 text-sm font-semibold text-[#e4e1e6] transition-colors hover:bg-[#2a2a2d] whitespace-nowrap"
              >
                Voltar à loja
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
