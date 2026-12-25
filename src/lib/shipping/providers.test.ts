import { describe, expect, it } from 'vitest';
import { CentralDoFreteAdapter, FrenetAdapter, GoFretesAdapter, MelhorEnvioAdapter, quoteAvailableProviders } from './providers';
import type { QuoteInput, ShippingProvider } from './types';

describe('FrenetAdapter', () => {
  it('envia cada volume calculado e normaliza somente tarifas válidas', async () => {
    let payload: Record<string, unknown> | undefined;
    const adapter = new FrenetAdapter('private-token', async (_url, init) => {
      payload = JSON.parse(String(init?.body));
      return new Response(JSON.stringify({ ShippingSevicesArray: [
        { ServiceCode: 'ECO', ServiceDescription: 'Econômico', Carrier: 'Central', CarrierCode: 'CTR', ShippingPrice: '189.90', DeliveryTime: '5', Error: false },
        { ServiceCode: 'BAD', Error: true, ShippingPrice: '0' },
      ] }));
    });
    const rates = await adapter.quote({
      originPostalCode: '01001-000', destinationPostalCode: '20040-020', declaredValueCents: 50000,
      volumes: [
        { id: 'a', family: 'ABSORPTIVE_PANEL_RECT', lengthCm: 122, widthCm: 62, heightCm: 22, weightKg: 14.05, productWeightKg: 14, tareWeightKg: 0.05, items: [{ variantId: '1', quantity: 4 }], exclusive: false, confidence: 'validated' },
        { id: 'b', family: 'ABSORPTIVE_PANEL_RECT', lengthCm: 122, widthCm: 62, heightCm: 7, weightKg: 3.55, productWeightKg: 3.5, tareWeightKg: 0.05, items: [{ variantId: '1', quantity: 1 }], exclusive: false, confidence: 'validated' },
      ],
    });
    expect((payload?.ShippingItemArray as unknown[])).toHaveLength(2);
    expect(rates).toEqual([expect.objectContaining({ priceCents: 18990, serviceCode: 'frenet_ctr_eco' })]);
  });
});

const input: QuoteInput = {
  originPostalCode: '03619-100', destinationPostalCode: '20040-002', declaredValueCents: 78694, centralCargoTypes: [7],
  volumes: [
    { id: 'v1', family: 'PANEL_60X60', lengthCm: 122, widthCm: 62, heightCm: 32, weightKg: 14, productWeightKg: 13.95, tareWeightKg: 0.05, declaredValueCents: 78694, items: [{ variantId: 'demo', quantity: 1 }], exclusive: false, confidence: 'validated' },
  ],
};

describe('CentralDoFreteAdapter — apenas cotação', () => {
  it('envia volumes e classificação e só aceita tarifas sem termo de isenção', async () => {
    const adapter = new CentralDoFreteAdapter('test-token', async (url, init) => {
      expect(url).toBe('https://api.centraldofrete.com/v1/quotation');
      expect(new Headers(init?.headers).get('Authorization')).toBe('test-token');
      expect(JSON.parse(String(init?.body))).toEqual({ from: '03619100', to: '20040002', invoice_amount: 786.94, cargo_types: [7], volumes: [{ quantity: 1, width: 62, height: 32, length: 122, weight: 14 }] });
      return new Response(JSON.stringify({ code: 'TEST123', prices: [
        { id: 21, shipping_carrier: 'Exige Isenção', price: 172.27, is_required_term: true, delivery_time: 10 },
        { id: 22, shipping_carrier: 'Sem Isenção', price: 230.4, is_required_term: false, max_delivery_time: 7, dispatch: 'Coleta' },
        { id: 23, shipping_carrier: 'Termo desconhecido', price: 190, delivery_time: 5 },
      ] }));
    });
    expect(await adapter.quote(input)).toEqual([expect.objectContaining({ carrier: 'Sem Isenção', priceCents: 23040, deliveryDays: 7, serviceCode: 'central_TEST123_22' })]);
  });
  it('não cotar carga sem classificação validada', async () => {
    const adapter = new CentralDoFreteAdapter('test-token', async () => { throw new Error('não deve chamar'); });
    expect(await adapter.quote({ ...input, centralCargoTypes: [] })).toEqual([]);
  });
});

describe('MelhorEnvioAdapter', () => {
  it('envia valor segurado exato por volume e interpreta preço de conta, sem Azul comercial', async () => {
    const adapter = new MelhorEnvioAdapter('test-token', 'Sonar (test@example.com)', async (url, init) => {
      expect(url).toBe('https://melhorenvio.com.br/api/v2/me/shipment/calculate');
      expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer test-token');
      const payload = JSON.parse(String(init?.body));
      expect(payload.volumes).toEqual([{ width: 62, height: 32, length: 122, weight: 14, insurance: 786.94 }]);
      return new Response(JSON.stringify([
        { id: 3, name: 'Package', company: { name: 'Jadlog' }, price: '250.00', custom_price: '233.82', custom_delivery_time: 2 },
        { id: 4, company: { name: 'Azul Cargo' }, price: '140.00' },
        { id: 5, company: { name: 'Sem cobertura' }, error: 'indisponível', price: '100.00' },
      ]));
    });
    expect(await adapter.quote(input)).toEqual([expect.objectContaining({ provider: 'melhor-envio', priceCents: 23382, deliveryDays: 2 })]);
  });
  it('não cotar seguro incorreto ou ausente', async () => {
    const adapter = new MelhorEnvioAdapter('test-token', 'Sonar (test@example.com)', async () => { throw new Error('não deve chamar'); });
    expect(await adapter.quote({ ...input, declaredValueCents: 99999 })).toEqual([]);
  });
});

describe('comparação de provedores', () => {
  it('ignora falhas e preserva resultados reais; bloqueia qualquer volume estimado', async () => {
    const fail: ShippingProvider = { id: 'offline', quote: async () => { throw new Error('offline'); } };
    const ok: ShippingProvider = { id: 'ok', quote: async () => [{ provider: 'ok', carrier: 'Teste', serviceName: 'Frete', serviceCode: 'real', priceCents: 20000, description: 'fixture de teste' }] };
    expect(await quoteAvailableProviders([fail, ok], input)).toHaveLength(1);
    expect(await quoteAvailableProviders([ok], { ...input, volumes: [{ ...input.volumes[0], confidence: 'estimated' }] })).toEqual([]);
  });
});

describe('GoFretesAdapter — API v3 oficial, somente cotação', () => {
  const goInput: QuoteInput = { ...input, volumes: [{ ...input.volumes[0], goFretesProductId: 236 }] };
  it('envia o volume real com valor exato e ignora isenção, ausência de coleta ou tarifa inválida', async () => {
    const adapter = new GoFretesAdapter('test-token', async (url, init) => {
      expect(url).toBe('https://api.gofretes.com.br/quotation');
      expect(JSON.parse(String(init?.body))).toEqual({
        token: 'test-token', automatic: false,
        sender: { name: 'Sonar Acústicos', addressZipCode: '03619100' },
        recipient: { name: 'Cotação de frete', addressZipCode: '20040002' },
        products: [{ category: 236, quantity: 1, weight: 14, width: 62, height: 32, length: 122, price: 786.94 }],
      });
      return new Response(JSON.stringify({ id: 123, options: [
        { id: 1, price: 202.05, hasTerm: true, hasCollect: true, shippingCompanyTradeName: 'Isenção' },
        { id: 2, price: 211.28, hasTerm: false, hasCollect: true, shippingCompanyTradeName: 'Transportadora', minDeadline: 6, maxDeadline: 6 },
        { id: 3, price: 101, hasCollect: true, shippingCompanyTradeName: 'Termo desconhecido' },
        { id: 4, price: 80, hasTerm: false, hasCollect: false, shippingCompanyTradeName: 'Sem coleta' },
        { id: 5, price: 0, hasTerm: false, hasCollect: true, shippingCompanyTradeName: 'Preço inválido' },
      ] }));
    });
    expect(await adapter.quote(goInput)).toEqual([expect.objectContaining({ provider: 'go-fretes', priceCents: 21128, deliveryDays: 6, serviceCode: 'gofretes_123_2' })]);
  });
  it('não chama API com perfil estimado, classificação ausente ou valor divergente', async () => {
    const adapter = new GoFretesAdapter('test-token', async () => { throw new Error('não deve chamar'); });
    expect(await adapter.quote(input)).toEqual([]);
    expect(await adapter.quote({ ...goInput, declaredValueCents: 99999 })).toEqual([]);
    expect(await adapter.quote({ ...goInput, volumes: [{ ...goInput.volumes[0], confidence: 'estimated' }] })).toEqual([]);
  });
  it('envia vários volumes individualmente e preserva a soma do valor declarado', async () => {
    const adapter = new GoFretesAdapter('test-token', async (_url, init) => {
      const payload = JSON.parse(String(init?.body));
      expect(payload.products).toHaveLength(2);
      expect(payload.products.map((v: {price: number}) => v.price)).toEqual([786.94, 786.94]);
      expect(payload.automatic).toBe(false);
      return new Response(JSON.stringify({ id: 124, options: [] }));
    });
    expect(await adapter.quote({ ...goInput, declaredValueCents: 157388, volumes: [...goInput.volumes, { ...goInput.volumes[0], id: 'v2' }] })).toEqual([]);
  });
});
