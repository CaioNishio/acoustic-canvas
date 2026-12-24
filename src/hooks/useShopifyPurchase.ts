import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { toast } from 'sonner';
import {
  storefrontApiRequest,
  PRODUCT_BY_HANDLE_QUERY,
  type ShopifyProduct,
} from '@/lib/shopify';
import { useCartStore } from '@/stores/cartStore';
import { shopifyHandleFor, unmappedReasonFor, type UnmappedReason } from '@/lib/shopifyCatalog';

/**
 * Liga um produto do catalogo LOCAL (identificado por slug) ao carrinho Shopify.
 *
 * Antes desta ponte, um produto recomendado pela calculadora ou aberto em
 * /produtos era um beco sem saida: o cliente via a recomendacao e precisava
 * reencontrar o item na /loja por conta propria. Agora qualquer tela que conheca
 * o slug consegue vender.
 *
 * O variantId e resolvido em runtime pelo handle (ver shopifyCatalog.ts) e
 * cacheado pelo react-query — nao ha ID de variante congelado no codigo.
 */

export type PurchaseStatus =
  /** Comprável: variante resolvida, da para adicionar ao carrinho. */
  | 'disponivel'
  /** Resolvendo o produto na Shopify. */
  | 'carregando'
  /** Existe na loja, mas a variante esta esgotada. */
  | 'esgotado'
  /** Nao ha contraparte na Shopify: ainda nao publicado. */
  | 'nao-publicado'
  /** Servico/item sob medida: vende por orcamento, nao por carrinho. */
  | 'sob-orcamento'
  /** Mapeado, mas a loja nao respondeu ou o handle nao existe mais. */
  | 'indisponivel';

export interface UseShopifyPurchaseResult {
  status: PurchaseStatus;
  /** Preco da variante na Shopify (fonte de verdade), quando resolvido. */
  price: { amount: string; currencyCode: string } | null;
  /** Produto completo da Shopify, para telas que queiram imagens/descricao da loja. */
  product: ShopifyProduct | null;
  /** Adiciona ao carrinho. No-op silencioso quando status !== 'disponivel'. */
  addToCart: (quantity?: number) => Promise<void>;
  /** true enquanto o carrinho esta sincronizando com a Shopify. */
  isAddingToCart: boolean;
}

interface ResolvedVariant {
  product: ShopifyProduct;
  variantId: string;
  variantTitle: string;
  price: { amount: string; currencyCode: string };
  availableForSale: boolean;
  selectedOptions: Array<{ name: string; value: string }>;
}

/** Traduz o motivo de exclusao do mapa para o status exposto a UI. */
function statusFromReason(reason: UnmappedReason): PurchaseStatus {
  return reason === 'sob-orcamento' ? 'sob-orcamento' : 'nao-publicado';
}

export interface PurchaseSelection {
  dimensions?: string;
  color?: string;
  price?: number;
}

const normalized = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const faceKey = (value: string) => {
  const match = value.match(/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)/i);
  if (!match) return null;
  const factor = /\bcm\b/i.test(value) ? 10 : 1;
  return [Number(match[1].replace(',', '.')) * factor, Number(match[2].replace(',', '.')) * factor].sort((a,b)=>a-b).join('x');
};

async function resolveVariant(handle: string, selection?: PurchaseSelection): Promise<ResolvedVariant | null> {
  const data = await storefrontApiRequest(PRODUCT_BY_HANDLE_QUERY, { handle });
  const product = data?.data?.product;
  if (!product) return null;

  // Primeira variante disponivel; se nenhuma estiver, a primeira mesmo — assim
  // a UI consegue distinguir "esgotado" de "produto sumiu da loja".
  const variants = product.variants?.edges?.map((e: { node: unknown }) => e.node) ?? [];
  if (variants.length === 0) return null;
  // On product pages, only offer a purchase when the variant matches the
  // selected face dimensions, color, and displayed price. Otherwise quote.
  const matching = selection ? variants.filter((v: {
    selectedOptions?: Array<{ name: string; value: string }>; price: { amount: string; currencyCode: string };
  }) => {
    const opts = v.selectedOptions ?? [];
    const size = opts.find(o => /tamanho|medida|dimens|size|kit/.test(normalized(o.name)));
    const color = opts.find(o => /cor|color|colour/.test(normalized(o.name)));
    if (selection.dimensions) {
      if (!size) return false;
      const dimensionKey = faceKey(selection.dimensions);
      if (dimensionKey ? faceKey(size.value) !== dimensionKey : normalized(size.value) !== normalized(selection.dimensions)) return false;
    }
    if (selection.color && (!color || normalized(color.value) !== normalized(selection.color))) return false;
    if (selection.price !== undefined && (v.price.currencyCode !== 'BRL' || Math.round(Number(v.price.amount)*100) !== Math.round(selection.price*100))) return false;
    return true;
  }) : variants;
  if (matching.length === 0) return null;
  const variant = matching.find((v: { availableForSale: boolean }) => v.availableForSale) ?? matching[0];

  return {
    product: { node: product } as ShopifyProduct,
    variantId: variant.id,
    variantTitle: variant.title,
    price: variant.price,
    availableForSale: Boolean(variant.availableForSale),
    selectedOptions: variant.selectedOptions ?? [],
  };
}

export function useShopifyPurchase(slug: string, selection?: PurchaseSelection): UseShopifyPurchaseResult {
  const handle = shopifyHandleFor(slug);
  const reason = unmappedReasonFor(slug);
  const addItem = useCartStore((s) => s.addItem);
  const isAddingToCart = useCartStore((s) => s.isLoading);

  const { data, isLoading } = useQuery({
    queryKey: ['shopify-variant', handle, selection?.dimensions, selection?.color, selection?.price],
    queryFn: () => resolveVariant(handle!, selection),
    // Sem handle nao ha o que buscar — evita uma request condenada a falhar.
    enabled: Boolean(handle),
    // Preco e disponibilidade mudam devagar; 5 min evita uma request por card
    // renderizado numa grade de produtos.
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });

  const status: PurchaseStatus = !handle
    ? statusFromReason(reason ?? 'nao-publicado')
    : isLoading
      ? 'carregando'
      : !data
        ? 'indisponivel'
        : data.availableForSale
          ? 'disponivel'
          : 'esgotado';

  const addToCart = useCallback(
    async (quantity = 1) => {
      if (status !== 'disponivel' || !data) return;
      await addItem({
        product: data.product,
        variantId: data.variantId,
        variantTitle: data.variantTitle,
        price: data.price,
        quantity,
        selectedOptions: data.selectedOptions,
      });
      toast.success('Adicionado ao carrinho', {
        description: data.product.node.title,
      });
    },
    [status, data, addItem],
  );

  return {
    status,
    price: data?.price ?? null,
    product: data?.product ?? null,
    addToCart,
    isAddingToCart,
  };
}
