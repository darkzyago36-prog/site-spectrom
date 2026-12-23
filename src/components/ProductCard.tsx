import { useState } from 'react';
import { Package, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { formatarPreco } from '../utils/pix';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onOpenDetail: (product: Product) => void;
}

export function ProductCard({
  product,
  onAddToCart,
  onOpenDetail,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const disponivel = product.preco > 0;

  return (
    <article className="glass-surface group flex h-full flex-col overflow-hidden rounded-xl border border-[#514255]/45 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#bd00ff]/65">
      <button
        type="button"
        onClick={() => onOpenDetail(product)}
        aria-label={`Ver detalhes de ${product.nome}`}
        className="relative aspect-video w-full overflow-hidden bg-[#1b1b1e] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00dbe9]"
      >
        {!imgError ? (
          <img
            src={product.imagem}
            alt={`Arte do benefício ${product.nome}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#281235] to-[#131316] p-4 text-center">
            <Package className="h-8 w-8 text-[#ecb2ff]" aria-hidden="true" />
            <span className="mt-2 font-display text-sm font-bold text-[#e4e1e6]">
              {product.nome}
            </span>
          </div>
        )}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
            disponivel
              ? 'bg-gradient-to-t from-[#1f1f22]/75 via-transparent to-transparent'
              : 'bg-[#131316]/50'
          }`}
        />
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs font-medium text-[#d4c0d7]/80">
          <span className="uppercase tracking-[0.06em]">{product.categoriaNome}</span>
          <span aria-hidden="true" className="text-[#9d8ba0]">·</span>
          <span className={disponivel ? 'text-[#00dbe9]' : 'text-[#9d8ba0]'}>
            {disponivel ? 'Disponível' : 'Em breve'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="mt-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] rounded-sm"
        >
          <h3 className="font-display text-xl font-bold tracking-tight text-[#e4e1e6] transition-colors group-hover:text-[#ecb2ff]">
            {product.nome}
          </h3>
        </button>

        <p className="mb-5 mt-2 text-sm leading-relaxed text-[#d4c0d7]">
          {product.descricao}
        </p>

        <div className="mt-auto flex items-center justify-between gap-4 border-t border-[#514255]/35 pt-4">
          <div className="min-w-0">
            <span
              className={`block font-display text-lg font-bold tabular-nums whitespace-nowrap ${
                disponivel ? 'text-[#e4e1e6]' : 'text-[#9d8ba0]'
              }`}
            >
              {disponivel ? formatarPreco(product.preco) : 'Em breve'}
            </span>
          </div>

          {disponivel ? (
            <button
              type="button"
              onClick={() => onAddToCart(product)}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#bd00ff] px-4 text-xs font-semibold text-white transition-all duration-150 hover:bg-[#a600e0] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9]"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Adicionar</span>
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex h-10 items-center rounded-lg border border-[#514255]/45 bg-[#2a2a2d]/50 px-4 text-xs font-semibold text-[#9d8ba0] cursor-not-allowed whitespace-nowrap shrink-0"
            >
              Indisponível
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
