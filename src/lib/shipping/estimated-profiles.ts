import type { ShippingVolume } from './types';

/** Referências físicas do catálogo Sonar (products.ts) e regras históricas Alexandre.
 * Pesos são nominais/interpolados, não pesados. Só estimativas de orçamento,
 * nunca para contratação, emissão fiscal ou Shopify CarrierService.
 */
type Component = { length: number; width: number; height: number; weight: number; max: number; pair: boolean; count: number };
export type EstimatedProfile = { source: string; components: Component[] };
export const ESTIMATED_PROFILES: Record<string, EstimatedProfile> = {
  "painel-acustico-snr3250|600 × 600 mm": {
    "components": [
      {
        "length": 60,
        "width": 60,
        "height": 5,
        "weight": 2.5,
        "max": 8,
        "pair": true,
        "count": 1
      }
    ],
    "source": "Catálogo SNR3250: 2,5–5,8 kg (60–200 cm); interpolação por comprimento."
  },
  "painel-acustico-snr6450|600 × 600 mm": {
    "components": [
      {
        "length": 60,
        "width": 60,
        "height": 5,
        "weight": 3.8,
        "max": 8,
        "pair": true,
        "count": 1
      }
    ],
    "source": "Catálogo SNR6450: 3,8–8,2 kg (60–180 cm); interpolação por comprimento."
  },
  "painel-acustico-snr3250|800 × 600 mm": {
    "components": [
      {
        "length": 80,
        "width": 60,
        "height": 5,
        "weight": 3,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo SNR3250: 2,5–5,8 kg (60–200 cm); interpolação por comprimento."
  },
  "painel-acustico-snr6450|800 × 600 mm": {
    "components": [
      {
        "length": 80,
        "width": 60,
        "height": 5,
        "weight": 4.6,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo SNR6450: 3,8–8,2 kg (60–180 cm); interpolação por comprimento."
  },
  "painel-acustico-snr3250|1000 × 600 mm": {
    "components": [
      {
        "length": 100,
        "width": 60,
        "height": 5,
        "weight": 3.5,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo SNR3250: 2,5–5,8 kg (60–200 cm); interpolação por comprimento."
  },
  "painel-acustico-snr6450|1000 × 600 mm": {
    "components": [
      {
        "length": 100,
        "width": 60,
        "height": 5,
        "weight": 5.3,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo SNR6450: 3,8–8,2 kg (60–180 cm); interpolação por comprimento."
  },
  "painel-acustico-snr3250|1200 × 600 mm": {
    "components": [
      {
        "length": 120,
        "width": 60,
        "height": 5,
        "weight": 4,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo SNR3250: 2,5–5,8 kg (60–200 cm); interpolação por comprimento."
  },
  "painel-acustico-snr6450|1200 × 600 mm": {
    "components": [
      {
        "length": 120,
        "width": 60,
        "height": 5,
        "weight": 6,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo SNR6450: 3,8–8,2 kg (60–180 cm); interpolação por comprimento."
  },
  "painel-acustico-snr3250|1500 × 600 mm": {
    "components": [
      {
        "length": 150,
        "width": 60,
        "height": 5,
        "weight": 4.7,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo SNR3250: 2,5–5,8 kg (60–200 cm); interpolação por comprimento."
  },
  "painel-acustico-snr6450|1500 × 600 mm": {
    "components": [
      {
        "length": 150,
        "width": 60,
        "height": 5,
        "weight": 7.1,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo SNR6450: 3,8–8,2 kg (60–180 cm); interpolação por comprimento."
  },
  "painel-acustico-snr3250|1800 × 600 mm": {
    "components": [
      {
        "length": 180,
        "width": 60,
        "height": 5,
        "weight": 5.4,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo SNR3250: 2,5–5,8 kg (60–200 cm); interpolação por comprimento."
  },
  "painel-acustico-snr6450|1800 × 600 mm": {
    "components": [
      {
        "length": 180,
        "width": 60,
        "height": 5,
        "weight": 8.2,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo SNR6450: 3,8–8,2 kg (60–180 cm); interpolação por comprimento."
  },
  "painel-moldura-madeira|600 × 600 mm": {
    "components": [
      {
        "length": 60,
        "width": 60,
        "height": 6.5,
        "weight": 3.5,
        "max": 4,
        "pair": true,
        "count": 1
      }
    ],
    "source": "Catálogo moldura: peso de 3,5–7,0 kg interpolado; 65 mm."
  },
  "painel-moldura-madeira|800 × 600 mm": {
    "components": [
      {
        "length": 80,
        "width": 60,
        "height": 6.5,
        "weight": 4.7,
        "max": 3,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo moldura: peso de 3,5–7,0 kg interpolado; 65 mm."
  },
  "painel-moldura-madeira|1000 × 600 mm": {
    "components": [
      {
        "length": 100,
        "width": 60,
        "height": 6.5,
        "weight": 5.9,
        "max": 3,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo moldura: peso de 3,5–7,0 kg interpolado; 65 mm."
  },
  "painel-moldura-madeira|1200 × 600 mm": {
    "components": [
      {
        "length": 120,
        "width": 60,
        "height": 6.5,
        "weight": 7,
        "max": 3,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo moldura: peso de 3,5–7,0 kg interpolado; 65 mm."
  },
  "painel-acustico-snr3225-slim|": {
    "components": [
      {
        "length": 60,
        "width": 60,
        "height": 2.5,
        "weight": 1.2,
        "max": 8,
        "pair": true,
        "count": 1
      }
    ],
    "source": "Catálogo: 60×60×2,5 cm, 1,2 kg."
  },
  "painel-mdf-vazado|": {
    "components": [
      {
        "length": 60,
        "width": 60,
        "height": 5,
        "weight": 4.2,
        "max": 2,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: 60×60×5 cm, 4,2 kg; proteção frontal."
  },
  "painel-hexagonal|": {
    "components": [
      {
        "length": 40,
        "width": 40,
        "height": 5,
        "weight": 1.4,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: Ø 40 cm, 5 cm, 1,4 kg; caixa retangular."
  },
  "painel-circle-360|": {
    "components": [
      {
        "length": 60,
        "width": 60,
        "height": 5,
        "weight": 2.5,
        "max": 4,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: Ø50 ou Ø60; referência conservadora Ø60 e peso de SNR3250 60cm."
  },
  "nuvem-acustica-snr3250|1200 × 600 mm": {
    "components": [
      {
        "length": 120,
        "width": 60,
        "height": 5,
        "weight": 3.8,
        "max": 3,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: 120×60×5 cm, faixa 3,8–6,5 kg, limite menor."
  },
  "nuvem-acustica-snr3250|1200 × 1200 mm": {
    "components": [
      {
        "length": 120,
        "width": 120,
        "height": 5,
        "weight": 6.5,
        "max": 2,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: 120×120×5 cm, faixa 3,8–6,5 kg, limite maior."
  },
  "bass-trap-corner-3s-snr6430|": {
    "components": [
      {
        "length": 100,
        "width": 40,
        "height": 29,
        "weight": 6,
        "max": 2,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: dimensões externas 100×40×29 cm, 6 kg; agrupamento conservador em 2."
  },
  "bass-trap-membrana-snr6420|": {
    "components": [
      {
        "length": 60,
        "width": 60,
        "height": 10,
        "weight": 12,
        "max": 1,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: 60×60×10 cm; peso de referência 12kg do motor existente (caixa MDF e membrana)."
  },
  "difusor-qrd|": {
    "components": [
      {
        "length": 60,
        "width": 60,
        "height": 7.5,
        "weight": 5.5,
        "max": 1,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: 60×60×7,5 cm, peso nominal publicado; uma peça por proteção individual."
  },
  "difusor-skyline|": {
    "components": [
      {
        "length": 60,
        "width": 60,
        "height": 7.5,
        "weight": 5.5,
        "max": 1,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: 60×60×7,5 cm, peso nominal publicado; uma peça por proteção individual."
  },
  "difusor-bidimensional|": {
    "components": [
      {
        "length": 60,
        "width": 60,
        "height": 7.5,
        "weight": 6,
        "max": 1,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: 60×60×7,5 cm, peso nominal publicado; uma peça por proteção individual."
  },
  "baffles-acusticos|": {
    "components": [
      {
        "length": 120,
        "width": 60,
        "height": 5,
        "weight": 3.8,
        "max": 3,
        "pair": false,
        "count": 1
      }
    ],
    "source": "Catálogo: 120×30 ou 120×60 cm; referência conservadora 120×60, peso Nuvem D32 equivalente."
  },
  "biombo-acustico-retratil|180 × 60 × 5 cm (cada folha)": {
    "components": [
      {
        "length": 180,
        "width": 60,
        "height": 17,
        "weight": 18,
        "max": 1,
        "pair": false,
        "count": 1
      }
    ],
    "source": "3 folhas D32 de 5cm, peso interpolado por folha +2kg ferragens; altura dobrada 17cm."
  },
  "biombo-acustico-retratil|150 × 60 × 5 cm (cada folha)": {
    "components": [
      {
        "length": 150,
        "width": 60,
        "height": 17,
        "weight": 15.9,
        "max": 1,
        "pair": false,
        "count": 1
      }
    ],
    "source": "3 folhas D32 de 5cm, peso interpolado por folha +2kg ferragens; altura dobrada 17cm."
  },
  "biombo-acustico-retratil|120 × 60 × 5 cm (cada folha)": {
    "components": [
      {
        "length": 120,
        "width": 60,
        "height": 17,
        "weight": 13.8,
        "max": 1,
        "pair": false,
        "count": 1
      }
    ],
    "source": "3 folhas D32 de 5cm, peso interpolado por folha +2kg ferragens; altura dobrada 17cm."
  },
  "kit-estudio-classic|": {
    "source": "Composição explícita no catálogo oficial; volumes estimados por cada componente.",
    "components": [
      {
        "length": 100,
        "width": 40,
        "height": 29,
        "weight": 6,
        "max": 2,
        "pair": false,
        "count": 2
      },
      {
        "length": 60,
        "width": 60,
        "height": 5,
        "weight": 2.5,
        "max": 8,
        "pair": true,
        "count": 4
      },
      {
        "length": 120,
        "width": 60,
        "height": 5,
        "weight": 3.8,
        "max": 3,
        "pair": false,
        "count": 2
      }
    ]
  },
  "kit-estudio-premium|": {
    "source": "Composição explícita no catálogo oficial; volumes estimados por cada componente.",
    "components": [
      {
        "length": 100,
        "width": 40,
        "height": 29,
        "weight": 6,
        "max": 2,
        "pair": false,
        "count": 4
      },
      {
        "length": 120,
        "width": 60,
        "height": 5,
        "weight": 4,
        "max": 4,
        "pair": false,
        "count": 8
      },
      {
        "length": 120,
        "width": 60,
        "height": 5,
        "weight": 3.8,
        "max": 3,
        "pair": false,
        "count": 3
      }
    ]
  },
  "kit-estudio-pro|": {
    "source": "Composição explícita no catálogo oficial; volumes estimados por cada componente.",
    "components": [
      {
        "length": 100,
        "width": 40,
        "height": 29,
        "weight": 6,
        "max": 2,
        "pair": false,
        "count": 8
      },
      {
        "length": 120,
        "width": 60,
        "height": 5,
        "weight": 4,
        "max": 4,
        "pair": false,
        "count": 12
      },
      {
        "length": 120,
        "width": 120,
        "height": 5,
        "weight": 6.5,
        "max": 2,
        "pair": false,
        "count": 3
      },
      {
        "length": 60,
        "width": 60,
        "height": 7.5,
        "weight": 5.5,
        "max": 1,
        "pair": false,
        "count": 4
      }
    ]
  }
};

type Line = { slug: string; size?: string; quantity: number; totalCents: number };
export function estimatedProfile(slug: string, size?: string): EstimatedProfile | undefined {
  return ESTIMATED_PROFILES[slug + '|' + (!size || size === 'Padrão' ? '' : size)];
}

export function estimateShippingVolumes(lines: readonly Line[]): ShippingVolume[] | null {
  if (!lines.length) return null;
  const volumes: ShippingVolume[] = [];
  for (const line of lines) {
    const profile = estimatedProfile(line.slug, line.size);
    if (!profile || !Number.isSafeInteger(line.quantity) || line.quantity < 1 || line.quantity > 500 ||
        !Number.isSafeInteger(line.totalCents) || line.totalCents < 1) return null;
    const local: ShippingVolume[] = [];
    for (const component of profile.components) {
      for (let remaining = line.quantity * component.count; remaining > 0;) {
        const n = Math.min(remaining, component.max);
        remaining -= n;
        const length = component.pair && n > 1 ? component.length * 2 : component.length;
        const height = component.height * (component.pair ? Math.ceil(n / 2) : n);
        const productWeightKg = Math.ceil(component.weight * n * 100) / 100;
        const tareWeightKg = 0.3; // Reserva estimada de proteção, padrão dimensional +2 cm.
        local.push({
          id: 'estimate-' + volumes.length + '-' + local.length,
          family: 'MANUAL_REVIEW',
          lengthCm: length + 2, widthCm: component.width + 2, heightCm: height + 2,
          weightKg: Math.ceil((productWeightKg + tareWeightKg) * 10) / 10,
          productWeightKg, tareWeightKg, goFretesProductId: 236,
          items: [{ variantId: line.slug, quantity: n }],
          exclusive: true, confidence: 'estimated',
        });
        if (local.length + volumes.length > 100) return null;
      }
    }
    // Para kits, a distribuição proporcional ao peso é apenas referência de
    // declaração para a cotação; o total é sempre o preço do servidor.
    let assigned = 0;
    const sumWeight = local.reduce((sum, v) => sum + v.productWeightKg, 0);
    for (let i = 0; i < local.length; i++) {
      const v = local[i];
      const value = i === local.length - 1 ? line.totalCents - assigned :
        Math.floor(line.totalCents * v.productWeightKg / sumWeight);
      if (!Number.isSafeInteger(value) || value < 1) return null;
      v.declaredValueCents = value;
      assigned += value;
    }
    volumes.push(...local);
  }
  return volumes;
}
