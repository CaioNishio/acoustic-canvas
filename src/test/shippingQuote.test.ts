import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import handler from '../../netlify/functions/quote-shipping.mts';
import { productPrices } from '@/data/productPrices';

const fixture = {
  variantId: 'teste-variante', title: 'Painel de teste', family: 'PANEL_60X60',
  lengthCm: 60, widthCm: 60, thicknessCm: 5, unitWeightKg: 2,
  validationStatus: 'validated', centralCargoTypeId: 7,
  publicSelection: { slug: 'painel-acustico-snr3250', size: '600 × 600 mm', color: 'Preto' },
};
const payload = { cep: '20040-002', items: [{ slug: 'painel-acustico-snr3250', size: '600 × 600 mm', color: 'Preto', quantity: 1, unitPrice: 0 }] };
const req = (body: unknown = payload) => new Request('https://sonaracusticos.com/api/frete/cotar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

beforeEach(() => {
  vi.stubEnv('SONAR_SHIPPING_RATES_ENABLED', 'true');
  vi.stubEnv('SONAR_SHIPPING_CATALOG_JSON', JSON.stringify([fixture]));
  vi.stubEnv('SONAR_SHIPPING_ORIGIN_POSTAL_CODE', '03619100');
  vi.stubEnv('CENTRAL_DO_FRETE_TOKEN', 'token-de-teste');
  vi.stubEnv('FRENET_TOKEN', '');
  vi.stubEnv('MELHOR_ENVIO_TOKEN', '');
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe('cotação da vitrine Sonar', () => {
  it('consulta somente combinação validada e usa preço do catálogo do servidor', async () => {
    const mock = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body));
      expect(body.invoice_amount).toBe(productPrices['painel-acustico-snr3250'].basePrice);
      expect(body.from).toBe('03619100');
      expect(body.to).toBe('20040002');
      expect(body.volumes[0]).toMatchObject({ quantity: 1, length: 122, width: 62, height: 7, weight: 2.05 });
      return new Response(JSON.stringify({ code: 'DEMO', prices: [{ id: 8, shipping_carrier: 'Transportadora teste', price: 180.5, is_required_term: false, delivery_time: 5 }] }));
    });
    vi.stubGlobal('fetch', mock);
    const result = await (await handler(req())).json();
    expect(mock).toHaveBeenCalledOnce();
    expect(result).toMatchObject({ manualQuote: false, rates: [{ priceCents: 18050, serviceCode: 'central_DEMO_8' }] });
  });
  it('mantém fallback sem consultar provedor se desativado, estimado ou combinação desconhecida', async () => {
    const mock = vi.fn(); vi.stubGlobal('fetch', mock);
    vi.stubEnv('SONAR_SHIPPING_RATES_ENABLED', 'false');
    expect(await (await handler(req())).json()).toEqual({ rates: [], manualQuote: true });
    vi.stubEnv('SONAR_SHIPPING_RATES_ENABLED', 'true');
    vi.stubEnv('SONAR_SHIPPING_CATALOG_JSON', JSON.stringify([{ ...fixture, validationStatus: 'estimated' }]));
    expect(await (await handler(req())).json()).toEqual({ rates: [], manualQuote: true });
    vi.stubEnv('SONAR_SHIPPING_CATALOG_JSON', JSON.stringify([fixture]));
    expect(await (await handler(req({ ...payload, items: [{ ...payload.items[0], color: 'Desconhecida' }] }))).json()).toEqual({ rates: [], manualQuote: true });
    expect(mock).not.toHaveBeenCalled();
  });
});
