import { describe, expect, it } from "vitest";
import { buildQuoteCheckoutMessage, formatQuoteCep, isValidQuoteCep } from "@/lib/quoteCheckout";
import type { QuoteCartItem } from "@/contexts/QuoteCartContext";

const panel: QuoteCartItem = {
  slug: "painel-acustico-snr3250",
  name: "Painel Acústico SNR3250",
  image: "/panel.png",
  size: "1200 × 600 mm",
  color: "Azul Marinho",
  unitPrice: 149.7,
  unit: "un",
  quantity: 2,
};

describe("solicitação de cotação e checkout", () => {
  it("exige CEP válido para entrega e rejeita carrinho vazio", () => {
    for (const cep of ["", "123", "00000-000", "123456789"]) {
      expect(buildQuoteCheckoutMessage([panel], 299.4, "delivery", cep)).toBeNull();
    }
    expect(buildQuoteCheckoutMessage([], 0, "pickup", "")).toBeNull();
    expect(isValidQuoteCep("18048-115")).toBe(true);
    expect(formatQuoteCep("18048115")).toBe("18048-115");
  });

  it("preserva medida, cor e quantidade, diferenciando subtotal de frete", () => {
    const message = buildQuoteCheckoutMessage([panel], 299.4, "delivery", "18048115");
    expect(message).toContain("1200 × 600 mm");
    expect(message).toContain("Azul Marinho");
    expect(message).toContain("× 2");
    expect(message).toContain("299,40");
    expect(message).toContain("Subtotal dos produtos (sem frete)");
    expect(message).toContain("18048-115");
    expect(message).toContain("link seguro de pagamento via Pix ou cartão");
  });

  it("permite combinar retirada sem exigir ou enviar o CEP", () => {
    const message = buildQuoteCheckoutMessage([panel], 299.4, "pickup", "18048115");
    expect(message).toContain("Retirada");
    expect(message).not.toContain("18048-115");
    expect(message).not.toContain("frete grátis");
  });
});
