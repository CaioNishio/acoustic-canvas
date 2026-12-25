import type { QuoteCartItem } from "@/contexts/QuoteCartContext";
import { formatPrice } from "@/data/productPrices";
import type { NormalizedRate } from "@/lib/shipping/types";

export type DeliveryMethod = "delivery" | "pickup";

export function normalizeQuoteCep(value: string): string {
  return value.replace(/\D/g, "");
}

export function isValidQuoteCep(value: string): boolean {
  const digits = normalizeQuoteCep(value);
  return /^\d{8}$/.test(digits) && digits !== "00000000";
}

export function formatQuoteCep(value: string): string {
  const digits = normalizeQuoteCep(value);
  return digits.length > 5 ? digits.slice(0, 5) + "-" + digits.slice(5) : digits;
}

/** Solicita uma proposta. Nunca promete um frete, prazo ou pagamento antes da conferência. */
export function buildQuoteCheckoutMessage(
  items: readonly QuoteCartItem[],
  subtotal: number,
  method: DeliveryMethod,
  cep: string,
  shippingRate?: Pick<NormalizedRate, 'carrier' | 'serviceName' | 'serviceCode' | 'priceCents' | 'deliveryDays' | 'estimated'>,
): string | null {
  if (items.length === 0 || (method === "delivery" && !isValidQuoteCep(cep))) return null;
  const lines = items.map((item, i) =>
    `${i + 1}. ${item.name}${item.size ? ` (${item.size})` : ""}${item.color ? ` — Cor: ${item.color}` : ""} × ${item.quantity} = ${formatPrice(item.unitPrice * item.quantity)}`
  );
  return [
    "🔊 *Orçamento Sonar Acústicos*",
    ...lines,
    "",
    `*Subtotal dos produtos (sem frete):* ${formatPrice(subtotal)}`,
    method === "delivery" ? `*Entrega — CEP:* ${formatQuoteCep(cep)}` : "*Retirada:* a combinar.",
    ...(method === "delivery" && shippingRate && Number.isSafeInteger(shippingRate.priceCents) && shippingRate.priceCents > 0 ? [`*Frete ${shippingRate.estimated ? 'estimado' : 'cotado'} (a confirmar):* ${shippingRate.carrier} — ${shippingRate.serviceName}: ${formatPrice(shippingRate.priceCents / 100)}${shippingRate.deliveryDays ? ` (${shippingRate.deliveryDays} dias úteis estimados)` : ""}. Referência: ${shippingRate.serviceCode}.`] : []),
    "",
    "Gostaria de confirmar a disponibilidade, o prazo e o valor total e receber o link seguro de pagamento via Pix ou cartão.",
  ].join("\n");
}
