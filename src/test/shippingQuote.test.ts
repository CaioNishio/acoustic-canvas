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
  vi.stubEnv('SONAR_SHIPPING_ESTIMATES_ENABLED', 'false');
  vi.stubEnv('SONAR_SHIPPING_CATALOG_JSON', JSON.stringify([fixture]));
  vi.stubEnv('SONAR_SHIPPING_ORIGIN_POSTAL_CODE', '03619100');
  vi.stubEnv('CENTRAL_DO_FRETE_TOKEN', 'token-de-teste');
  vi.stubEnv('FRENET_TOKEN', '');
  vi.stubEnv('GO_FRETES_TOKEN', '');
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
  it('encaminha o carrinho validado à GoFretes e não exibe tarifa com isenção', async () => {
    vi.stubEnv('CENTRAL_DO_FRETE_TOKEN', '');
    vi.stubEnv('GO_FRETES_TOKEN', 'teste');
    vi.stubEnv('SONAR_SHIPPING_CATALOG_JSON', JSON.stringify([{ ...fixture, goFretesProductId: 236 }]));
    const mock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe('https://api.gofretes.com.br/quotation');
      const body = JSON.parse(String(init?.body));
      expect(body.automatic).toBe(false);
      expect(body.recipient.addressZipCode).toBe('20040002');
      expect(body.products[0]).toMatchObject({ category: 236, quantity: 1, length: 122, width: 62, height: 7, weight: 2.05, price: productPrices['painel-acustico-snr3250'].basePrice });
      return new Response(JSON.stringify({ id: 123, options: [
        { id: 1, price: 202.05, hasTerm: true, hasCollect: true, shippingCompanyTradeName: 'Isenção' },
        { id: 2, price: 211.28, hasTerm: false, hasCollect: true, shippingCompanyTradeName: 'Transportadora', maxDeadline: 6 },
      ] }));
    });
    vi.stubGlobal('fetch', mock);
    expect(await (await handler(req())).json()).toMatchObject({ manualQuote: false, rates: [{ priceCents: 21128, serviceCode: 'gofretes_123_2' }] });
    expect(mock).toHaveBeenCalledOnce();
  });
  it('estimativa por perfil de catálogo é cotada e marcada, sem usar dado físico validado fictício', async () => {
    vi.stubEnv('SONAR_SHIPPING_RATES_ENABLED','false');
    vi.stubEnv('SONAR_SHIPPING_ESTIMATES_ENABLED','true');
    vi.stubEnv('GO_FRETES_TOKEN','teste');
    vi.stubEnv('SONAR_SHIPPING_CATALOG_JSON','');
    const mock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe('https://api.gofretes.com.br/quotation');
      const body = JSON.parse(String(init?.body));
      expect(body.automatic).toBe(false);
      expect(body.products[0]).toMatchObject({ category:236, quantity:1, length:62, width:62, height:7, weight:2.8, price:114.4 });
      return new Response(JSON.stringify({ id: 321, options: [
        { id: 1, price: 100, shippingCompanyTradeName:'Transportadora', hasTerm:false, hasCollect:true },
        { id: 2, price: 70, shippingCompanyTradeName:'Isenção', hasTerm:true, hasCollect:true },
      ] }));
    });
    vi.stubGlobal('fetch', mock);
    expect(await (await handler(req())).json()).toMatchObject({ manualQuote:false, estimated:true, rates:[{ priceCents:10000, estimated:true }] });
    expect(mock).toHaveBeenCalledOnce();
    expect(await (await handler(req({ ...payload, items:[{ slug:'cortina-acustica-snr96c', quantity:1 }] }))).json()).toEqual({ rates:[], manualQuote:true });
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
