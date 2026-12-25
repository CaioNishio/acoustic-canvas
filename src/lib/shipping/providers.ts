import type { NormalizedRate, QuoteInput, ShippingProvider } from './types';

type FrenetResponse = { ShippingSevicesArray?: Array<{ ServiceCode?: string; ServiceDescription?: string; Carrier?: string; CarrierCode?: string; ShippingPrice?: string | number; DeliveryTime?: string | number; Error?: boolean; Msg?: string }> };

const numberValue = (value: unknown): number | undefined => {
  if (typeof value !== 'number' && typeof value !== 'string') return undefined;
  if (typeof value === 'string' && !/^\d+(?:\.\d+)?$/.test(value.trim())) return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : undefined;
};
const cents = (value: unknown): number | undefined => {
  const n = numberValue(value);
  return n === undefined ? undefined : Math.round(n * 100);
};
const timeoutSignal = (): AbortSignal | undefined => typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(8000) : undefined;
const positiveDays = (value: unknown): number | undefined => {
  const n = numberValue(value);
  return n === undefined ? undefined : Math.ceil(n);
};

export class FrenetAdapter implements ShippingProvider {
  readonly id = 'frenet';
  constructor(private readonly token: string, private readonly fetcher: typeof fetch = fetch) {}

  async quote(input: QuoteInput): Promise<NormalizedRate[]> {
    if (!this.token) throw new Error('FRENET_TOKEN não configurado.');
    const response = await this.fetcher('https://api.frenet.com.br/shipping/quote', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', token: this.token },
      signal: timeoutSignal(),
      body: JSON.stringify({
        SellerCEP: input.originPostalCode.replace(/\D/g, ''),
        RecipientCEP: input.destinationPostalCode.replace(/\D/g, ''),
        ShipmentInvoiceValue: input.declaredValueCents / 100,
        RecipientCountry: 'BR',
        ShippingItemArray: input.volumes.map((volume) => ({ Height: volume.heightCm, Length: volume.lengthCm, Width: volume.widthCm, Weight: volume.weightKg, Quantity: 1, SKU: volume.items.map((item) => item.sku ?? item.variantId).join(',') })),
      }),
    });
    if (!response.ok) throw new Error(`Frenet respondeu HTTP ${response.status}.`);
    const data = await response.json() as FrenetResponse;
    return (data.ShippingSevicesArray ?? [])
      .filter((rate) => !rate.Error && cents(rate.ShippingPrice) && rate.ServiceCode)
      .map((rate) => ({
        provider: this.id,
        carrier: rate.Carrier ?? 'Transportadora',
        serviceName: rate.ServiceDescription ?? 'Frete',
        serviceCode: `frenet_${rate.CarrierCode ?? 'service'}_${rate.ServiceCode}`.toLowerCase(),
        priceCents: cents(rate.ShippingPrice)!,
        deliveryDays: positiveDays(rate.DeliveryTime),
        description: `Cotação Frenet para os volumes físicos do pedido.`,
      }));
  }
}

type CentralPrice = {
  id?: number;
  shipping_carrier?: string;
  price?: number;
  is_required_term?: boolean;
  delivery_time?: number;
  min_delivery_time?: number;
  max_delivery_time?: number;
  service_type?: string | null;
  modal?: string;
  dispatch?: string | null;
  min_collect_time?: number | null;
  max_collect_time?: number | null;
};
type CentralQuotation = { code?: string; prices?: CentralPrice[] };

/** Central do Frete — somente cotação, API oficial. Nunca contrata, nem aceita termo de isenção. */
export class CentralDoFreteAdapter implements ShippingProvider {
  readonly id = 'central-do-frete';
  constructor(private readonly token: string, private readonly fetcher: typeof fetch = fetch) {}

  async quote(input: QuoteInput): Promise<NormalizedRate[]> {
    if (!this.token) throw new Error('CENTRAL_DO_FRETE_TOKEN não configurado.');
    const cargoTypes = [...new Set(input.centralCargoTypes ?? [])];
    if (!cargoTypes.length || cargoTypes.some(id => !Number.isInteger(id) || id <= 0)) return [];
    const response = await this.fetcher('https://api.centraldofrete.com/v1/quotation', {
      method: 'POST',
      signal: timeoutSignal(),
      headers: { Authorization: this.token, Accept: 'application/json', 'Content-Type': 'application/json', source: 'API' },
      body: JSON.stringify({
        from: input.originPostalCode.replace(/\D/g, ''),
        to: input.destinationPostalCode.replace(/\D/g, ''),
        invoice_amount: input.declaredValueCents / 100,
        cargo_types: cargoTypes,
        volumes: input.volumes.map(v => ({ quantity: 1, width: v.widthCm, height: v.heightCm, length: v.lengthCm, weight: v.weightKg })),
      }),
    });
    if (!response.ok) throw new Error(`Central do Frete respondeu HTTP ${response.status}.`);
    const data = await response.json() as CentralQuotation;
    if (typeof data.code !== 'string' || !/^[A-Za-z0-9_-]+$/.test(data.code) || !Array.isArray(data.prices)) return [];
    return data.prices
      .filter(rate => rate.is_required_term === false && Number.isSafeInteger(rate.id) && (rate.id ?? 0) > 0 && typeof rate.shipping_carrier === 'string' && Boolean(rate.shipping_carrier.trim()) && cents(rate.price))
      .map(rate => ({
        provider: this.id,
        carrier: rate.shipping_carrier!,
        serviceName: [rate.service_type || rate.modal || 'Frete', rate.dispatch].filter(Boolean).join(' — '),
        serviceCode: `central_${data.code}_${rate.id}`,
        priceCents: cents(rate.price)!,
        deliveryDays: positiveDays(rate.max_delivery_time ?? rate.delivery_time),
        description: `Cotação Central do Frete. Prazo de entrega após a coleta/postagem; coleta: ${rate.max_collect_time == null ? 'a combinar' : rate.max_collect_time + ' dias úteis'}.`,
      }));
  }
}

type MelhorRate = {
  id?: number;
  name?: string;
  company?: { name?: string };
  error?: string | boolean;
  price?: string | number;
  custom_price?: string | number;
  delivery_time?: string | number;
  custom_delivery_time?: string | number;
};

/** Melhor Envio — somente cotação de volumes com seguro por pacote conciliado. */
export class MelhorEnvioAdapter implements ShippingProvider {
  readonly id = 'melhor-envio';
  constructor(private readonly token: string, private readonly userAgent: string, private readonly fetcher: typeof fetch = fetch) {}

  async quote(input: QuoteInput): Promise<NormalizedRate[]> {
    if (!this.token || !this.userAgent) throw new Error('Melhor Envio não configurado.');
    // Não distribua valores de seguro por estimativa: cada embalagem deve ter seu valor confirmado.
    const insured = input.volumes.map(v => v.declaredValueCents);
    if (!insured.length || insured.some(v => !Number.isSafeInteger(v) || (v ?? 0) <= 0) || insured.reduce<number>((sum, v) => sum + (v ?? 0), 0) !== input.declaredValueCents) return [];
    const response = await this.fetcher('https://melhorenvio.com.br/api/v2/me/shipment/calculate', {
      method: 'POST',
      signal: timeoutSignal(),
      headers: { Authorization: `Bearer ${this.token}`, Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': this.userAgent },
      body: JSON.stringify({
        from: { postal_code: input.originPostalCode.replace(/\D/g, '') },
        to: { postal_code: input.destinationPostalCode.replace(/\D/g, '') },
        volumes: input.volumes.map(v => ({ width: v.widthCm, height: v.heightCm, length: v.lengthCm, weight: v.weightKg, insurance: v.declaredValueCents! / 100 })),
        options: { receipt: false, own_hand: false },
      }),
    });
    if (!response.ok) throw new Error(`Melhor Envio respondeu HTTP ${response.status}.`);
    const rates = await response.json() as MelhorRate[];
    if (!Array.isArray(rates)) return [];
    return rates.filter(rate => !rate.error && Number.isSafeInteger(rate.id) && (rate.id ?? 0) > 0 && typeof rate.company?.name === 'string' && rate.company.name.trim() && !/azul/i.test(rate.company.name) && cents(rate.custom_price ?? rate.price))
      .map(rate => ({
        provider: this.id,
        carrier: rate.company!.name!,
        serviceName: rate.name || 'Frete',
        serviceCode: `melhorenvio_${rate.id}`,
        priceCents: cents(rate.custom_price ?? rate.price)!,
        deliveryDays: positiveDays(rate.custom_delivery_time ?? rate.delivery_time),
        description: 'Cotação Melhor Envio para volumes físicos, com seguro conciliado.',
      }));
  }
}

/** Uma falha de provedor não derruba as demais cotações. Nenhuma tarifa sintética. */
export async function quoteAvailableProviders(providers: readonly ShippingProvider[], input: QuoteInput): Promise<NormalizedRate[]> {
  if (!input.volumes.length || input.volumes.some(v => v.confidence !== 'validated')) return [];
  const results = await Promise.allSettled(providers.map(provider => provider.quote(input)));
  return results.flatMap(result => result.status === 'fulfilled' ? result.value : [])
    .filter(rate => Number.isSafeInteger(rate.priceCents) && rate.priceCents > 0 && rate.serviceCode)
    .sort((a, b) => a.priceCents - b.priceCents);
}

type GoFretesOption = {
  id?: number;
  price?: number;
  minDeadline?: number;
  maxDeadline?: number;
  hasTerm?: boolean;
  hasCollect?: boolean;
  shippingCompanyTradeName?: string;
  shippingCompanyName?: string;
};
type GoFretesQuotation = { id?: number; options?: GoFretesOption[] };

/**
 * API aberta v3: https://api.gofretes.com.br/index.html.
 * Somente POST /quotation com automatic:false; não escolhe, contrata ou paga frete.
 * O campo category recebe o ID correspondente da lista oficial /Products.
 */
export class GoFretesAdapter implements ShippingProvider {
  readonly id = 'go-fretes';
  constructor(private readonly token: string, private readonly fetcher: typeof fetch = fetch, private readonly allowEstimated = false) {}

  async quote(input: QuoteInput): Promise<NormalizedRate[]> {
    if (!this.token) throw new Error('GO_FRETES_TOKEN não configurado.');
    const origin = input.originPostalCode.replace(/\D/g, '');
    const destination = input.destinationPostalCode.replace(/\D/g, '');
    if (!/^\d{8}$/.test(origin) || !/^\d{8}$/.test(destination) || origin === '00000000' || destination === '00000000') return [];
    const valid = input.volumes.length > 0 && input.volumes.every(v =>
      (v.confidence === 'validated' || (this.allowEstimated && v.confidence === 'estimated')) && Number.isSafeInteger(v.goFretesProductId) && (v.goFretesProductId ?? 0) > 0 &&
      Number.isSafeInteger(v.declaredValueCents) && (v.declaredValueCents ?? 0) > 0 &&
      [v.lengthCm, v.widthCm, v.heightCm, v.weightKg].every(n => Number.isFinite(n) && n > 0));
    if (!valid || input.volumes.reduce((total, v) => total + (v.declaredValueCents ?? 0), 0) !== input.declaredValueCents) return [];
    const response = await this.fetcher('https://api.gofretes.com.br/quotation', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      signal: timeoutSignal(),
      body: JSON.stringify({
        token: this.token,
        automatic: false,
        sender: { name: 'Sonar Acústicos', addressZipCode: origin },
        recipient: { name: 'Cotação de frete', addressZipCode: destination },
        products: input.volumes.map(v => ({
          category: v.goFretesProductId, quantity: 1, weight: v.weightKg, width: v.widthCm,
          height: v.heightCm, length: v.lengthCm, price: v.declaredValueCents! / 100,
        })),
      }),
    });
    if (!response.ok) throw new Error('GoFretes respondeu HTTP ' + response.status + '.');
    const data = await response.json() as GoFretesQuotation;
    if (!Number.isSafeInteger(data.id) || (data.id ?? 0) <= 0 || !Array.isArray(data.options)) return [];
    const estimated = input.volumes.some(v => v.confidence === 'estimated');
    return data.options
      .filter(rate => rate.hasTerm === false && rate.hasCollect === true &&
        Number.isSafeInteger(rate.id) && (rate.id ?? 0) > 0 &&
        typeof (rate.shippingCompanyTradeName || rate.shippingCompanyName) === 'string' &&
        Boolean((rate.shippingCompanyTradeName || rate.shippingCompanyName)?.trim()) && cents(rate.price))
      .map(rate => ({
        provider: this.id,
        carrier: (rate.shippingCompanyTradeName || rate.shippingCompanyName)!.trim(),
        serviceName: 'Coleta',
        serviceCode: 'gofretes_' + data.id + '_' + rate.id,
        priceCents: cents(rate.price)!,
        deliveryDays: positiveDays(rate.maxDeadline ?? rate.minDeadline),
        estimated,
        description: estimated ? 'Estimativa GoFretes calculada com pesos e embalagens de referência; aguarde a confirmação da Sonar antes do pagamento.' : 'Cotação GoFretes sem termo de isenção, sujeita à confirmação dos dados físicos e da coleta.',
      }));
  }
}

/** Compatibilidade de provedores pendentes; não utilizada para GoFretes na vitrine. */
export class PendingProviderAdapter implements ShippingProvider {
  constructor(readonly id: string) {}
  async quote(_input: QuoteInput): Promise<NormalizedRate[]> {
    throw new Error(`${this.id}: integração pendente de credencial e documentação oficial da conta.`);
  }
}
export const goFretes = new PendingProviderAdapter('go-fretes');
