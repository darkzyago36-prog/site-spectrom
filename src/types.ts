export type CategoryId = 'vips' | 'tags' | 'cosmeticos' | 'kits' | 'dinheiros';

export type OrderStatus = 'AGUARDANDO PAGAMENTO' | 'PAGO' | 'CANCELADO';

export interface Category {
  id: CategoryId;
  nome: string;
  subtitulo: string;
}

export interface Product {
  id: string;
  nome: string;
  categoriaId: CategoryId;
  categoriaNome: string;
  descricao: string;
  preco: number;
  imagem: string;
  destaque?: string;
}

export interface CartItem {
  id: string;
  quantidade: number;
}

export interface OrderItem {
  id: string;
  nome: string;
  quantidade: number;
  precoUnitario: number;
}

export interface Order {
  id: string;
  data: string;
  nick: string;
  itens: OrderItem[];
  total: number;
  status: OrderStatus;
  pixCodigo: string;
}
