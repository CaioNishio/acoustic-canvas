import { describe, expect, it } from 'vitest';
import { ESTIMATED_PROFILES, estimateShippingVolumes } from './estimated-profiles';

describe('estimativas de perfis Sonar (não vinculantes)', () => {
  it('mapeia 34 referências e mantém tamanhos não cadastrados sob consulta', () => {
    expect(Object.keys(ESTIMATED_PROFILES)).toHaveLength(34);
    expect(estimateShippingVolumes([{ slug: 'painel-acustico-snr3250', size: '999 × 999 mm', quantity: 1, totalCents: 10000 }])).toBeNull();
    expect(estimateShippingVolumes([{ slug: 'cortina-acustica-snr96c', quantity: 1, totalCents: 40040 }])).toBeNull();
  });
  it('usa caixa 62×62×7 para 1 painel e agrupa 4 painéis respeitando as duas unidades por camada', () => {
    const one = estimateShippingVolumes([{ slug: 'painel-acustico-snr3250', size: '600 × 600 mm', quantity: 1, totalCents: 11440 }]);
    expect(one).toEqual([expect.objectContaining({ lengthCm: 62, widthCm: 62, heightCm: 7, weightKg: 2.8, confidence: 'estimated', declaredValueCents: 11440 })]);
    const pack = estimateShippingVolumes([{ slug: 'painel-acustico-snr3250', size: '600 × 600 mm', quantity: 4, totalCents: 45760 }]);
    expect(pack).toEqual([expect.objectContaining({ lengthCm: 122, widthCm: 62, heightCm: 12, weightKg: 10.3, confidence: 'estimated' })]);
  });
  it('separa os componentes de kits e preserva o valor total', () => {
    const pack = estimateShippingVolumes([{ slug: 'kit-estudio-pro', quantity: 1, totalCents: 564240 }])!;
    expect(pack.length).toBeGreaterThan(8);
    expect(pack.every(v => v.confidence === 'estimated' && v.goFretesProductId === 236)).toBe(true);
    expect(pack.reduce((total, v) => total + (v.declaredValueCents ?? 0), 0)).toBe(564240);
  });
});
