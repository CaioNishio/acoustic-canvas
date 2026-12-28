import { trackSonarMeta } from '@/lib/sonarMeta';
import { useRef, useState } from "react";
import { X, Minus, Plus, Trash2, ShoppingBag, Send, Truck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuoteCart } from "@/contexts/QuoteCartContext";
import { formatPrice } from "@/data/productPrices";
import { buildQuoteCheckoutMessage, formatQuoteCep, isValidQuoteCep, normalizeQuoteCep, type DeliveryMethod } from "@/lib/quoteCheckout";
import type { NormalizedRate } from "@/lib/shipping/types";

const liveQuoteEnabled = import.meta.env.VITE_SHIPPING_QUOTES_ENABLED === "true";
type QuoteState = { key: string; status: "loading" | "ready" | "manual"; rates: NormalizedRate[]; selected?: string; quotedAt?: number };
const validRate = (value: unknown): value is NormalizedRate => {
  if (!value || typeof value !== "object") return false;
  const r = value as Partial<NormalizedRate>;
  return typeof r.provider === "string" && typeof r.carrier === "string" && typeof r.serviceName === "string" && typeof r.serviceCode === "string" && Number.isSafeInteger(r.priceCents) && (r.priceCents ?? 0) > 0;
};

export default function QuoteCartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, clearCart, totalItems, subtotal } = useQuoteCart();
  const [cep, setCep] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("delivery");
  const [freteMsg, setFreteMsg] = useState("");
  const [quote, setQuote] = useState<QuoteState | null>(null);
  const requestSequence = useRef(0);
  const quotePayload = { cep: normalizeQuoteCep(cep), items: items.map(({ slug, size, color, quantity }) => ({ slug, size, color, quantity })) };
  const quoteKey = JSON.stringify(quotePayload);
  const currentQuote = deliveryMethod === "delivery" && quote?.key === quoteKey ? quote : null;
  const selectedRate = currentQuote?.status === "ready" && currentQuote.quotedAt && Date.now() - currentQuote.quotedAt < 10 * 60_000
    ? currentQuote.rates.find(rate => rate.serviceCode === currentQuote.selected)
    : undefined;

  const handleLiveQuote = async () => {
    if (!liveQuoteEnabled || deliveryMethod !== "delivery") return;
    if (!isValidQuoteCep(cep)) { setFreteMsg("Informe um CEP válido com 8 dígitos."); return; }
    const sequence = ++requestSequence.current;
    const key = quoteKey;
    setFreteMsg("");
    setQuote({ key, status: "loading", rates: [] });
    try {
      const response = await fetch("/api/frete/cotar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quotePayload),
        signal: typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(12000) : undefined,
      });
      if (!response.ok) throw new Error("Cotação indisponível");
      const data = await response.json();
      const rates = Array.isArray(data.rates) ? data.rates.filter(validRate).slice(0, 5) : [];
      if (sequence === requestSequence.current) setQuote({ key, status: rates.length ? "ready" : "manual", rates, selected: rates[0]?.serviceCode, quotedAt: Date.now() });
    } catch {
      if (sequence === requestSequence.current) setQuote({ key, status: "manual", rates: [] });
    }
  };

  const handleWhatsApp = () => {
    const msg = buildQuoteCheckoutMessage(items, subtotal, deliveryMethod, cep, liveQuoteEnabled ? selectedRate : undefined);
    if (!msg) {
      setFreteMsg("Informe um CEP válido com 8 dígitos ou escolha retirada a combinar.");
      return;
    }
    setFreteMsg("");
    trackSonarMeta("Contact");
    window.open(`https://wa.me/5511967484000?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
            onClick={closeCart}
          />
          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-background border-l border-border shadow-2xl z-[61] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-primary" />
                <h2 className="font-display text-lg font-bold text-foreground">Meu Orçamento</h2>
                {totalItems > 0 && (
                  <span className="bg-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                    {totalItems}
                  </span>
                )}
              </div>
              <button onClick={closeCart} className="p-2 hover:bg-muted rounded-lg transition-colors">
                <X size={20} className="text-muted-foreground" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground gap-3">
                  <ShoppingBag size={48} className="opacity-30" />
                  <p className="text-sm">Seu orçamento está vazio.</p>
                  <p className="text-xs">Adicione produtos para montar seu pedido.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item, i) => (
                    <div key={`${item.slug}-${item.size}-${item.color}-${i}`} className="flex gap-3 bg-card border border-border rounded-xl p-3">
                      <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-foreground truncate">{item.name}</h4>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {item.size && (
                            <span className="text-[10px] bg-muted px-2 py-0.5 rounded-md text-muted-foreground font-mono">
                              {item.size}
                            </span>
                          )}
                          {item.color && (
                            <span className="text-[10px] bg-muted px-2 py-0.5 rounded-md text-muted-foreground flex items-center gap-1">
                              {item.colorHex && <span className="w-2.5 h-2.5 rounded-full inline-block border border-border" style={{ backgroundColor: item.colorHex }} />}
                              {item.color}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => updateQuantity(i, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              className="w-7 h-7 flex items-center justify-center rounded-md border border-border hover:bg-muted disabled:opacity-30 transition-colors"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="text-sm font-bold w-8 text-center text-foreground">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(i, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center rounded-md border border-border hover:bg-muted transition-colors"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="text-sm font-bold text-primary">{formatPrice(item.unitPrice * item.quantity)}</span>
                        </div>
                      </div>
                      <button onClick={() => removeItem(i)} className="self-start p-1.5 hover:bg-destructive/10 rounded-md transition-colors">
                        <Trash2 size={14} className="text-destructive" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-border px-6 py-4 space-y-4">
                {/* Entrega / frete sob cotação */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <Truck size={14} className="text-primary" /> Como deseja receber?
                  </label>
                  <fieldset className="flex gap-2 text-sm" aria-label="Forma de recebimento">
                    <label className="flex-1 flex items-center gap-2 border border-border rounded-lg px-3 py-2 cursor-pointer">
                      <input type="radio" name="quote-delivery-method" value="delivery" checked={deliveryMethod === "delivery"}
                        onChange={() => { setDeliveryMethod("delivery"); setFreteMsg(""); }} />
                      Entrega
                    </label>
                    <label className="flex-1 flex items-center gap-2 border border-border rounded-lg px-3 py-2 cursor-pointer">
                      <input type="radio" name="quote-delivery-method" value="pickup" checked={deliveryMethod === "pickup"}
                        onChange={() => { setDeliveryMethod("pickup"); setFreteMsg(""); }} />
                      Retirada a combinar
                    </label>
                  </fieldset>
                  {deliveryMethod === "delivery" && (
                    <label className="block text-xs font-semibold text-foreground">
                      CEP de entrega
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        value={formatQuoteCep(cep)}
                        onChange={(e) => { setCep(normalizeQuoteCep(e.target.value).slice(0, 8)); setFreteMsg(""); }}
                        placeholder="00000-000"
                        maxLength={9}
                        aria-invalid={Boolean(freteMsg)}
                        className="mt-1 w-full px-3 py-2 text-sm border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                      />
                    </label>
                  )}
                  {liveQuoteEnabled && deliveryMethod === "delivery" && (
                    <div className="space-y-2">
                      <button type="button" onClick={handleLiveQuote} disabled={currentQuote?.status === "loading"} className="w-full px-3 py-2 text-sm font-semibold border border-border rounded-lg hover:bg-muted disabled:opacity-50">
                        {currentQuote?.status === "loading" ? "Consultando transportadoras…" : "Consultar frete"}
                      </button>
                      {currentQuote?.status === "manual" && <p role="status" className="text-xs text-muted-foreground">Não há cotação automática confirmada para este pedido. Solicite a proposta via WhatsApp.</p>}
                      {currentQuote?.status === "ready" && (
                        <fieldset aria-label="Opções de frete cotadas" className="max-h-36 overflow-y-auto space-y-1">
                          {currentQuote.rates.some(rate => rate.estimated) && <p className="text-xs text-muted-foreground">Estimativa baseada nas medidas e pesos de referência. Sujeita à conferência da Sonar.</p>}
                          {currentQuote.rates.map(rate => (
                            <label key={rate.serviceCode} className="flex gap-2 items-center rounded-lg border border-border p-2 cursor-pointer text-xs">
                              <input type="radio" name="quote-shipping-rate" checked={currentQuote.selected === rate.serviceCode} onChange={() => setQuote(previous => previous && previous.key === quoteKey ? { ...previous, selected: rate.serviceCode } : previous)} />
                              <span className="flex-1">{rate.carrier} — {rate.serviceName}{rate.deliveryDays ? <span className="block text-muted-foreground">{rate.deliveryDays} dias úteis estimados</span> : null}</span>
                              <strong>{formatPrice(rate.priceCents / 100)}</strong>
                            </label>
                          ))}
                        </fieldset>
                      )}
                      {selectedRate && <p className="text-xs text-muted-foreground">{selectedRate.estimated ? "Frete estimado" : "Frete cotado"}: {formatPrice(selectedRate.priceCents / 100)}. Valor sujeito à confirmação antes do pagamento.</p>}
                    </div>
                  )}
                  {freteMsg && <p role="alert" className="text-xs text-destructive">{freteMsg}</p>}
                  <p className="text-xs text-muted-foreground">
                    Confirmamos o frete, a disponibilidade e o prazo antes de encaminhar o link seguro de pagamento por Pix ou cartão.
                  </p>
                </div>

                {/* Subtotal */}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Subtotal sem frete ({totalItems} {totalItems === 1 ? "item" : "itens"})</span>
                  <span className="text-xl font-bold text-foreground">{formatPrice(subtotal)}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={clearCart}
                    className="px-4 py-3 text-sm font-semibold border-2 border-border text-muted-foreground rounded-lg hover:bg-muted transition-colors"
                  >
                    Limpar
                  </button>
                  <button
                    onClick={handleWhatsApp}
                    className="flex-1 px-6 py-3 bg-[#25D366] text-white font-semibold rounded-lg hover:bg-[#20bd5a] transition-colors inline-flex items-center justify-center gap-2 shadow-lg shadow-[#25D366]/20"
                  >
                    <Send size={16} /> Solicitar proposta via WhatsApp
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
