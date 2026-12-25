import { z } from 'zod';
import { productPrices, priceForSize } from '../../src/data/productPrices';
import { estimateShippingVolumes } from '../../src/lib/shipping/estimated-profiles';
import { packCart } from '../../src/lib/shipping/packing-engine';
import { CentralDoFreteAdapter, FrenetAdapter, GoFretesAdapter, MelhorEnvioAdapter, quoteAvailableProviders } from '../../src/lib/shipping/providers';
import type { ShippingProvider } from '../../src/lib/shipping/types';
import { makeCartItem, shippingCatalogSchema } from '../../src/lib/shipping/schema';

// Vitrine própria: não depende de CarrierService no plano Shopify Basic.
export const config = {
  path: '/api/frete/cotar',
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};

const requestSchema = z.object({
  cep: z.string().max(12),
  items: z.array(z.object({
    slug: z.string().min(1).max(100),
    size: z.string().max(140).optional(),
    color: z.string().max(80).optional(),
    quantity: z.number().int().min(1).max(500),
  })).min(1).max(100),
});
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const manual = () => json({ rates: [], manualQuote: true });
const postalCode = (s: string) => s.replace(/\D/g, '');
const validCep = (s: string) => /^\d{8}$/.test(s) && s !== '00000000';

export default async (request: Request) => {
  if (request.method !== 'POST') return json({ error: 'Método não permitido.' }, 405);
  const validatedEnabled = process.env.SONAR_SHIPPING_RATES_ENABLED === 'true';
  const estimateEnabled = process.env.SONAR_SHIPPING_ESTIMATES_ENABLED === 'true';
  if (!validatedEnabled && !estimateEnabled) return manual();
  const originHeader = request.headers.get('Origin');
  if (originHeader && originHeader !== new URL(request.url).origin) return json({ error: 'Origem inválida.' }, 403);
  try {
    const input = requestSchema.parse(await request.json());
    const destinationPostalCode = postalCode(input.cep);
    const originPostalCode = postalCode(process.env.SONAR_SHIPPING_ORIGIN_POSTAL_CODE ?? '03619100');
    if (!validCep(destinationPostalCode) || !validCep(originPostalCode)) return json({ error: 'CEP inválido.' }, 400);
    // Estimativa separada do checkout Shopify. Não passa no motor de tarifas
    // validadas e não pode ser usada para fechar compra ou contratar transporte.
    if (!validatedEnabled && estimateEnabled) {
      if (!process.env.GO_FRETES_TOKEN) return manual();
      const lines = [];
      let declaredValueCents = 0;
      let quantityTotal = 0;
      for (const line of input.items) {
        const pricing = productPrices[line.slug];
        if (!pricing || !['un', 'kit'].includes(pricing.unit)) return manual();
        const unitCents = Math.round(priceForSize(pricing, line.size ? { label: line.size, dimensions: line.size } : null) * 100);
        if (!Number.isSafeInteger(unitCents) || unitCents < 1) return manual();
        const totalCents = unitCents * line.quantity;
        declaredValueCents += totalCents;
        quantityTotal += line.quantity;
        if (quantityTotal > 100 || !Number.isSafeInteger(declaredValueCents)) return manual();
        lines.push({ ...line, totalCents });
      }
      const volumes = estimateShippingVolumes(lines);
      if (!volumes?.length) return manual();
      const rates = await new GoFretesAdapter(process.env.GO_FRETES_TOKEN, fetch, true)
        .quote({ originPostalCode, destinationPostalCode, declaredValueCents, volumes });
      const filtered = rates.filter(rate => rate.estimated === true && Number.isSafeInteger(rate.priceCents) && rate.priceCents > 0)
        .sort((a, b) => a.priceCents - b.priceCents).slice(0, 5);
      return json({ rates: filtered, manualQuote: filtered.length === 0, estimated: true });
    }
    if (!process.env.SONAR_SHIPPING_CATALOG_JSON) return manual();
    const catalog = shippingCatalogSchema.parse(JSON.parse(process.env.SONAR_SHIPPING_CATALOG_JSON));

    const cartItems = [];
    const centralCargoTypes: number[] = [];
    let centralCargoComplete = true;
    let declaredValueCents = 0;
    let quantityTotal = 0;
    for (const line of input.items) {
      const matches = catalog.filter(item => item.publicSelection?.slug === line.slug &&
        (item.publicSelection?.size ?? '') === (line.size ?? '') &&
        (item.publicSelection?.color ?? '') === (line.color ?? ''));
      if (matches.length !== 1 || matches[0].validationStatus !== 'validated') return manual();
      const item = matches[0];
      const pricing = productPrices[line.slug];
      if (!pricing || !['un', 'kit'].includes(pricing.unit)) return manual();
      // Sempre usa o valor publicado no servidor, nunca preço enviado pelo cliente.
      const price = priceForSize(pricing, line.size ? { label: line.size, dimensions: line.size } : null);
      const unitPriceCents = Math.round(price * 100);
      if (!Number.isSafeInteger(unitPriceCents) || unitPriceCents < 1) return manual();
      quantityTotal += line.quantity;
      const itemValue = unitPriceCents * line.quantity;
      declaredValueCents += itemValue;
      if (quantityTotal > 500 || !Number.isSafeInteger(declaredValueCents)) return manual();
      if (item.centralCargoTypeId) centralCargoTypes.push(item.centralCargoTypeId);
      else centralCargoComplete = false;
      cartItems.push(makeCartItem(item, line.quantity, itemValue));
    }
    const packed = packCart(cartItems);
    if (packed.manualQuoteItems.length || !packed.volumes.length || packed.volumes.length > 100 ||
      packed.volumes.some(v => v.confidence !== 'validated')) return manual();

    const providers: ShippingProvider[] = [];
    if (process.env.GO_FRETES_TOKEN) providers.push(new GoFretesAdapter(process.env.GO_FRETES_TOKEN));
    if (process.env.FRENET_TOKEN) providers.push(new FrenetAdapter(process.env.FRENET_TOKEN));
    if (centralCargoComplete && process.env.CENTRAL_DO_FRETE_TOKEN) providers.push(new CentralDoFreteAdapter(process.env.CENTRAL_DO_FRETE_TOKEN));
    if (process.env.MELHOR_ENVIO_TOKEN && process.env.SONAR_SHIPPING_USER_AGENT) providers.push(new MelhorEnvioAdapter(process.env.MELHOR_ENVIO_TOKEN, process.env.SONAR_SHIPPING_USER_AGENT));
    if (!providers.length) return manual();
    const rates = await quoteAvailableProviders(providers, {
      originPostalCode, destinationPostalCode, declaredValueCents, volumes: packed.volumes,
      centralCargoTypes: centralCargoComplete ? centralCargoTypes : [],
    });
    return json({ rates: rates.slice(0, 5), manualQuote: rates.length === 0 });
  } catch {
    // Não revelar credenciais, cadastro, resposta privada ou erros de terceiros.
    return manual();
  }
};
