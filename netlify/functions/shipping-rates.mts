import { packCart } from '../../src/lib/shipping/packing-engine';
import { CentralDoFreteAdapter, FrenetAdapter, GoFretesAdapter, MelhorEnvioAdapter, quoteAvailableProviders } from '../../src/lib/shipping/providers';
import type { ShippingProvider } from '../../src/lib/shipping/types';
import { makeCartItem, shippingCatalogSchema } from '../../src/lib/shipping/schema';

const SONAR_ORIGIN_POSTAL_CODE = '03619100';

type ShopifyRateItem = { variant_id?: number | string; quantity?: number; price?: number; grams?: number };
type ShopifyRateRequest = { rate?: { origin?: { postal_code?: string }; destination?: { postal_code?: string }; items?: ShopifyRateItem[] } };

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const cleanPostalCode = (value?: string) => (value ?? '').replace(/\D/g, '');
const validPostalCode = (value: string) => /^\d{8}$/.test(value) && value !== '00000000';

/**
 * Shopify CarrierService callback. Only validated physical data and authorized
 * provider credentials can produce rates. Shopify must separately enable a
 * compatible carrier service; absence of confirmed data always returns [].
 */
export default async (request: Request) => {
  if (request.method !== 'POST') return json(405, { error: 'Método não permitido.' });
  if (process.env.SONAR_SHIPPING_RATES_ENABLED !== 'true') return json(200, { rates: [] });
  try {
    const payload = await request.json() as ShopifyRateRequest;
    const destinationPostalCode = cleanPostalCode(payload.rate?.destination?.postal_code);
    const originPostalCode = cleanPostalCode(process.env.SONAR_SHIPPING_ORIGIN_POSTAL_CODE ?? SONAR_ORIGIN_POSTAL_CODE);
    const rawCatalog = process.env.SONAR_SHIPPING_CATALOG_JSON;
    const requestOrigin = cleanPostalCode(payload.rate?.origin?.postal_code);
    if (!rawCatalog || !validPostalCode(originPostalCode) || !validPostalCode(destinationPostalCode) || (requestOrigin && requestOrigin !== originPostalCode)) return json(200, { rates: [] });

    const catalog = shippingCatalogSchema.parse(JSON.parse(rawCatalog));
    const items = payload.rate?.items ?? [];
    if (!Array.isArray(items) || !items.length || items.length > 100) return json(200, { rates: [] });
    const cartItems = [];
    const centralCargoTypes: number[] = [];
    let centralCargoComplete = true;
    let quantityTotal = 0;
    let declaredValueCents = 0;
    for (const item of items) {
      const variantId = String(item.variant_id ?? '');
      const catalogItem = catalog.find((candidate) => candidate.variantId === variantId);
      if (!catalogItem || catalogItem.validationStatus !== 'validated' || !Number.isSafeInteger(item.quantity) || item.quantity! < 1 || !Number.isSafeInteger(item.price) || item.price! <= 0) return json(200, { rates: [] });
      const quantity = item.quantity!;
      quantityTotal += quantity;
      const itemValue = item.price! * quantity;
      declaredValueCents += itemValue;
      if (quantityTotal > 500 || !Number.isSafeInteger(declaredValueCents)) return json(200, { rates: [] });
      if (catalogItem.centralCargoTypeId) centralCargoTypes.push(catalogItem.centralCargoTypeId);
      else centralCargoComplete = false;
      cartItems.push(makeCartItem(catalogItem, quantity, itemValue));
    }
    const packed = packCart(cartItems);
    if (packed.manualQuoteItems.length || !packed.volumes.length || packed.volumes.length > 100 || packed.volumes.some(volume => volume.confidence !== 'validated')) return json(200, { rates: [] });

    const providers: ShippingProvider[] = [];
    if (process.env.GO_FRETES_TOKEN) providers.push(new GoFretesAdapter(process.env.GO_FRETES_TOKEN));
    if (process.env.FRENET_TOKEN) providers.push(new FrenetAdapter(process.env.FRENET_TOKEN));
    if (process.env.CENTRAL_DO_FRETE_TOKEN && centralCargoComplete) providers.push(new CentralDoFreteAdapter(process.env.CENTRAL_DO_FRETE_TOKEN));
    if (process.env.MELHOR_ENVIO_TOKEN && process.env.SONAR_SHIPPING_USER_AGENT) providers.push(new MelhorEnvioAdapter(process.env.MELHOR_ENVIO_TOKEN, process.env.SONAR_SHIPPING_USER_AGENT));
    const rates = await quoteAvailableProviders(providers, { originPostalCode, destinationPostalCode, declaredValueCents, volumes: packed.volumes, centralCargoTypes: centralCargoComplete ? centralCargoTypes : [] });
    return json(200, { rates: rates.map((rate) => ({ service_name: `${rate.carrier} — ${rate.serviceName}`, service_code: rate.serviceCode, total_price: String(rate.priceCents), currency: 'BRL', description: `${rate.description}${rate.deliveryDays ? ` Prazo estimado: ${rate.deliveryDays} dias úteis.` : ''}` })) });
  } catch {
    console.error(JSON.stringify({ event: 'shipping_rate_failure', ruleVersion: '1.0', message: 'invalid shipping request or configuration' }));
    // Shopify must use its configured fallback rates instead of receiving a guessed quote.
    return json(200, { rates: [] });
  }
};
