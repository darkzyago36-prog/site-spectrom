import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { CATEGORIAS, STORE_CONFIG } from '../data/catalog';
import { CategoryId } from '../types';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onSelectCategory: (id: CategoryId | 'todos') => void;
}

export function Header({ cartCount, onOpenCart, onSelectCategory }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: CategoryId) => {
    onSelectCategory(id);
    setMobileMenuOpen(false);
    const el = document.getElementById('catalogo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="glass-header sticky top-0 z-40 border-b border-[#514255]/40">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 lg:px-10">
        <a
          href="#topo"
          onClick={() => onSelectCategory('todos')}
          className="font-display text-xl font-extrabold tracking-tight text-[#e4e1e6] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] rounded-md"
        >
          {STORE_CONFIG.nome}
        </a>

        <nav
          aria-label="Categorias da loja"
          className="hidden md:flex items-center gap-7"
        >
          {CATEGORIAS.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleNavClick(cat.id)}
              className="relative text-sm font-medium text-[#d4c0d7] transition-colors duration-150 hover:text-[#e4e1e6] whitespace-nowrap shrink-0 py-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#bd00ff] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] rounded-sm"
            >
              {cat.nome}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir carrinho com ${cartCount} ${cartCount === 1 ? 'item' : 'itens'}`}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#bd00ff] px-4 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#a600e0] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] focus-visible:ring-offset-2 focus-visible:ring-offset-[#131316]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="tabular-nums">
              {cartCount > 0 ? `Carrinho (${cartCount})` : 'Carrinho'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#514255]/60 text-[#e4e1e6] transition-colors hover:bg-[#2a2a2d] md:hidden shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Categorias móveis"
          className="border-t border-[#514255]/40 bg-[#131316]/95 px-6 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {CATEGORIAS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleNavClick(cat.id)}
                className="flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium text-[#d4c0d7] transition-colors hover:bg-[#2a2a2d] hover:text-[#e4e1e6]"
              >
                {cat.nome}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
