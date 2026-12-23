import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OrdersModal } from './components/OrdersModal';
import { PixModal } from './components/PixModal';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CATEGORIAS, PRODUTOS, STORE_CONFIG } from './data/catalog';
import { CartItem, CategoryId, Order, OrderStatus, Product } from './types';
import { gerarCodigoPix, gerarIdPedido } from './utils/pix';

const CART_STORAGE_KEY = 'spectrom_smp_cart_v1';
const ORDERS_STORAGE_KEY = 'spectrom_smp_orders_v1';

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'todos'>('todos');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [cart, setCart] = useState<CartItem[]>(() =>
    loadStorage<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    loadStorage<Order[]>(ORDERS_STORAGE_KEY, [])
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [activePixOrder, setActivePixOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Insert') {
        event.preventDefault();
        setAdminOpen((prev) => !prev);
      }
      if (event.key === 'Escape') {
        setDetailProduct(null);
        setCartOpen(false);
        setActivePixOrder(null);
        setOrdersOpen(false);
        setAdminOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const availableCount = useMemo(
    () => PRODUTOS.filter((p) => p.preco > 0).length,
    []
  );

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantidade, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUTOS.filter((produto) => {
      if (selectedCategory !== 'todos' && produto.categoriaId !== selectedCategory) {
        return false;
      }
      if (onlyAvailable && produto.preco <= 0) {
        return false;
      }
      if (q) {
        const matchNome = produto.nome.toLowerCase().includes(q);
        const matchDesc = produto.descricao.toLowerCase().includes(q);
        const matchCat = produto.categoriaNome.toLowerCase().includes(q);
        return matchNome || matchDesc || matchCat;
      }
      return true;
    });
  }, [selectedCategory, onlyAvailable, searchQuery]);

  const showGrouped = selectedCategory === 'todos' && !searchQuery.trim();

  const groupedCategories = useMemo(() => {
    return CATEGORIAS.map((categoria) => ({
      categoria,
      itens: filteredProducts.filter((p) => p.categoriaId === categoria.id),
    })).filter((grupo) => grupo.itens.length > 0);
  }, [filteredProducts]);

  const handleAddToCart = (product: Product, quantidade = 1) => {
    if (product.preco <= 0) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        const nextQty = Math.min(
          STORE_CONFIG.limiteQuantidadePorItem,
          existing.quantidade + quantidade
        );
        if (nextQty === existing.quantidade) {
          setToast(`Limite de ${STORE_CONFIG.limiteQuantidadePorItem} unidades atingido.`);
          return prev;
        }
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantidade: nextQty } : i
        );
      }
      return [
        ...prev,
        { id: product.id, quantidade: Math.min(STORE_CONFIG.limiteQuantidadePorItem, quantidade) },
      ];
    });
    setToast(`${product.nome} adicionado ao carrinho.`);
    setCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const next = item.quantidade + delta;
          if (next <= 0) return null;
          return {
            ...item,
            quantidade: Math.min(STORE_CONFIG.limiteQuantidadePorItem, next),
          };
        })
        .filter((x): x is CartItem => x !== null)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const handleCheckout = (nick: string) => {
    const orderItems = cart
      .map((item) => {
        const produto = PRODUTOS.find((p) => p.id === item.id);
        if (!produto || produto.preco <= 0) return null;
        return {
          id: produto.id,
          nome: produto.nome,
          quantidade: item.quantidade,
          precoUnitario: produto.preco,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (!orderItems.length) return;

    const total = orderItems.reduce(
      (acc, item) => acc + item.precoUnitario * item.quantidade,
      0
    );

    const newOrder: Order = {
      id: gerarIdPedido(),
      data: new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      nick,
      itens: orderItems,
      total,
      status: 'AGUARDANDO PAGAMENTO',
      pixCodigo: gerarCodigoPix(total),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setCartOpen(false);
    setActivePixOrder(newOrder);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('catalogo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#131316] text-[#e4e1e6] flex flex-col">
      <Header
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onSelectCategory={setSelectedCategory}
      />

      <main className="flex-1">
        <HeroSection
          onExplore={scrollToCatalog}
          availableCount={availableCount}
        />

        <section
          id="catalogo"
          className="mx-auto max-w-7xl scroll-mt-20 px-6 py-12 lg:px-10 lg:py-16"
        >
          <div className="flex flex-col gap-5 border-b border-[#514255]/35 pb-7">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#e4e1e6]">
                  Loja oficial
                </h2>
                <p className="mt-1 text-sm text-[#d4c0d7]">
                  Selecione uma categoria ou busque pelo benefício desejado.
                </p>
              </div>
              <p className="text-xs font-medium tabular-nums text-[#9d8ba0]">
                {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'item exibido' : 'itens exibidos'}
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="tablist"
                aria-label="Filtrar por categoria"
                className="flex flex-wrap items-center gap-1 rounded-xl border border-[#514255]/45 bg-[#1b1b1e] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === 'todos'}
                  onClick={() => setSelectedCategory('todos')}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] ${
                    selectedCategory === 'todos'
                      ? 'bg-[#bd00ff] text-white'
                      : 'text-[#d4c0d7] hover:bg-[#2a2a2d] hover:text-[#e4e1e6]'
                  }`}
                >
                  Todos
                </button>
                {CATEGORIAS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] ${
                      selectedCategory === cat.id
                        ? 'bg-[#bd00ff] text-white'
                        : 'text-[#d4c0d7] hover:bg-[#2a2a2d] hover:text-[#e4e1e6]'
                    }`}
                  >
                    {cat.nome}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  aria-pressed={onlyAvailable}
                  onClick={() => setOnlyAvailable((prev) => !prev)}
                  className={`inline-flex h-10 items-center justify-center rounded-lg border px-4 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9] ${
                    onlyAvailable
                      ? 'border-[#00dbe9]/70 bg-[#00838b]/25 text-[#00dbe9]'
                      : 'border-[#514255]/60 bg-[#1b1b1e] text-[#d4c0d7] hover:border-[#9d8ba0] hover:text-[#e4e1e6]'
                  }`}
                >
                  Apenas disponíveis
                </button>

                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9d8ba0]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar produto..."
                    aria-label="Buscar produto"
                    className="h-10 w-full rounded-lg border border-[#514255]/60 bg-[#1b1b1e] pl-9 pr-9 text-sm text-[#e4e1e6] placeholder:text-[#9d8ba0]/80 focus:border-[#00dbe9] focus:outline-none focus:ring-2 focus:ring-[#00dbe9]/25 sm:w-56"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Limpar busca"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9d8ba0] hover:text-[#e4e1e6]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-[#514255]/40 bg-[#1b1b1e]/70 px-6 py-14 text-center">
              <p className="font-display text-xl font-bold text-[#e4e1e6]">
                Nenhum produto encontrado
              </p>
              <p className="mt-2 text-sm text-[#d4c0d7]">
                Tente limpar o filtro de categoria ou buscar por outro termo.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('todos');
                  setOnlyAvailable(false);
                  setSearchQuery('');
                }}
                className="mt-5 inline-flex h-10 items-center rounded-lg border border-[#514255]/70 px-5 text-xs font-semibold text-[#e4e1e6] transition-colors hover:bg-[#2a2a2d]"
              >
                Mostrar todos os itens
              </button>
            </div>
          ) : showGrouped ? (
            <div className="mt-12 flex flex-col gap-14">
              {groupedCategories.map(({ categoria, itens }) => (
                <div key={categoria.id} id={`categoria-${categoria.id}`}>
                  <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[#e4e1e6]">
                      {categoria.nome}
                    </h3>
                    <p className="text-sm text-[#9d8ba0]">{categoria.subtitulo}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {itens.map((produto) => (
                      <ProductCard
                        key={produto.id}
                        product={produto}
                        onAddToCart={(p) => handleAddToCart(p, 1)}
                        onOpenDetail={setDetailProduct}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((produto) => (
                <ProductCard
                  key={produto.id}
                  product={produto}
                  onAddToCart={(p) => handleAddToCart(p, 1)}
                  onOpenDetail={setDetailProduct}
                />
              ))}
            </div>
          )}
        </section>

        <section className="border-t border-[#514255]/30 bg-[#0e0e11]">
          <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#e4e1e6]">
              Como funciona a entrega
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="border-t border-[#514255]/45 pt-5">
                <p className="text-xs font-semibold tabular-nums text-[#ecb2ff]">01</p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#e4e1e6]">
                  Escolha seu benefício
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#d4c0d7]">
                  Adicione VIPs ou dinheiro in-game ao carrinho e revise os valores em
                  tempo real.
                </p>
              </div>

              <div className="border-t border-[#514255]/45 pt-5">
                <p className="text-xs font-semibold tabular-nums text-[#ffb1c3]">02</p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#e4e1e6]">
                  Informe seu nick e pague via Pix
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#d4c0d7]">
                  Digite seu nick exato do Minecraft e escaneie o QR Code ou use o Pix
                  Copia e Cola.
                </p>
              </div>

              <div className="border-t border-[#514255]/45 pt-5">
                <p className="text-xs font-semibold tabular-nums text-[#00dbe9]">03</p>
                <h3 className="mt-2 font-display text-lg font-bold text-[#e4e1e6]">
                  Conferência pela equipe
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#d4c0d7]">
                  A equipe do Spectrom SMP confirma o recebimento e libera o benefício
                  no servidor.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#514255]/35 bg-[#131316]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-xs text-[#9d8ba0] sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <p>© 2026 Spectrom SMP · Todos os direitos reservados.</p>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href={STORE_CONFIG.discordUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#e4e1e6]"
            >
              Discord
            </a>
            <button
              type="button"
              onClick={() => setOrdersOpen(true)}
              className="transition-colors hover:text-[#e4e1e6]"
            >
              Meus pedidos
            </button>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="transition-colors hover:text-[#e4e1e6]"
            >
              Painel admin
            </button>
          </div>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-[#00dbe9]/50 bg-[#1b1b1e]/95 px-4 py-3 text-sm font-medium text-[#e4e1e6] shadow-2xl shadow-black/60 backdrop-blur-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-[#00dbe9] shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}

      <ProductDetailModal
        product={detailProduct}
        onClose={() => setDetailProduct(null)}
        onAddMultiple={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        products={PRODUTOS}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleCheckout}
        onOpenOrders={() => setOrdersOpen(true)}
      />

      <PixModal
        order={activePixOrder}
        onClose={() => setActivePixOrder(null)}
      />

      <OrdersModal
        open={ordersOpen}
        orders={orders}
        onClose={() => setOrdersOpen(false)}
        onOpenPix={setActivePixOrder}
      />

      <AdminPanel
        open={adminOpen}
        products={PRODUTOS}
        orders={orders}
        onClose={() => setAdminOpen(false)}
        onUpdateStatus={handleUpdateOrderStatus}
      />
    </div>
  );
}
