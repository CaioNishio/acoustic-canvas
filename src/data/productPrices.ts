// ─── TABELA DE PREÇOS (gerada a partir da planilha PRECOS_COMPLETOS) ──────────
// Todos os valores em R$ (preço sugerido)
// Última revisão de referências: 24/12/2026

export interface SizePrice {
  dimensions: string;
  price: number;
}

export interface ProductPricing {
  /** Preço base (menor preço ou preço único) */
  basePrice: number;
  /** Unidade: "un", "m²", "metro", "kit", "projeto", "hora", "visita", "serviço" */
  unit: string;
  /** Preços por tamanho (quando há variações) */
  sizes?: SizePrice[];
  /** Observação extra */
  note?: string;
}

/** Mapa slug → pricing */
export const productPrices: Record<string, ProductPricing> = {
  // ── PAINÉIS ACÚSTICOS ─────────────────────────────────────────
  "painel-acustico-snr3250": {
    basePrice: 104.00,
    unit: "un",
    sizes: [
      { dimensions: "600×600×50 mm", price: 104.00 },
      { dimensions: "800×600×50 mm", price: 116.85 },
      { dimensions: "1000×600×50 mm", price: 129.70 },
      { dimensions: "1200×600×50 mm", price: 149.70 },
      { dimensions: "1500×600×50 mm", price: 189.70 },
      { dimensions: "1800×600×50 mm", price: 209.52 },
      { dimensions: "2000×600×50 mm", price: 229.47 },
    ],
    note: "Sob medida: consultar",
  },

  "painel-acustico-snr6450": {
    basePrice: 154.00,
    unit: "un",
    sizes: [
      { dimensions: "600×600×50 mm", price: 154.00 },
      { dimensions: "800×600×50 mm", price: 155.85 },
      { dimensions: "1000×600×50 mm", price: 157.70 },
      { dimensions: "1200×600×50 mm", price: 179.70 },
      { dimensions: "1500×600×50 mm", price: 209.20 },
      { dimensions: "1800×600×50 mm", price: 245.04 },
      { dimensions: "2000×600×50 mm", price: 268.93 },
    ],
    note: "Sob medida: consultar",
  },

  "painel-acustico-snr3225-slim": {
    basePrice: 94.00,
    unit: "un",
  },

  "painel-moldura-madeira": {
    basePrice: 134.00,
    unit: "un",
    sizes: [
      { dimensions: "600×600 mm", price: 134.00 },
      { dimensions: "800×600 mm", price: 156.85 },
      { dimensions: "1000×600 mm", price: 179.70 },
      { dimensions: "1200×600 mm", price: 209.70 },
    ],
    note: "Moldura proporcional à área; outros tamanhos sob consulta",
  },

  "painel-imagem-plotada": {
    basePrice: 144.00,
    unit: "un",
  },

  "painel-mdf-vazado": {
    basePrice: 154.00,
    unit: "un",
  },

  // ── PAINÉIS ESPECIAIS ─────────────────────────────────────────
  "painel-hexagonal": {
    basePrice: 124.00,
    unit: "un",
  },

  "painel-circle-360": {
    basePrice: 134.00,
    unit: "un",
  },

  "painel-triangular-3s": {
    basePrice: 114.00,
    unit: "un",
  },

  "painel-led-rgb": {
    basePrice: 156.00,
    unit: "un",
  },

  "painel-led-fosco": {
    basePrice: 146.00,
    unit: "un",
  },

  "hexagono-led-decorativo": {
    basePrice: 104.00,
    unit: "un",
  },

  "reflexive-panels": {
    basePrice: 176.00,
    unit: "un",
  },

  // ── NUVENS ACÚSTICAS ──────────────────────────────────────────
  "nuvem-acustica-snr3250": {
    basePrice: 184.00,
    unit: "un",
    sizes: [
      { dimensions: "1200×600×50 mm", price: 184.00 },
      { dimensions: "1200×1200×50 mm", price: 299.28 },
    ],
    note: "Medidas especiais sob consulta",
  },

  // ── BASS TRAPS ────────────────────────────────────────────────
  "bass-trap-corner-3s-snr6430": {
    basePrice: 240.00,
    unit: "un",
  },

  "bass-trap-membrana-snr6420": {
    basePrice: 294.45,
    unit: "un",
  },

  // ── DIFUSORES ─────────────────────────────────────────────────
  "difusor-qrd": {
    basePrice: 339.45,
    unit: "un",
  },

  "difusor-skyline": {
    basePrice: 324.45,
    unit: "un",
  },

  "difusor-bidimensional": {
    basePrice: 344.45,
    unit: "un",
  },

  // ── BAFFLES & FORROS ──────────────────────────────────────────
  "baffles-acusticos": {
    basePrice: 104.00,
    unit: "un",
  },

  "forro-acustico-modular": {
    basePrice: 92.75,
    unit: "m²",
  },

  // ── BIOMBOS ACÚSTICOS ─────────────────────────────────────────
  "biombo-acustico-retratil": {
    basePrice: 628.00,
    unit: "un",
    sizes: [
      { dimensions: "180×60×5 cm", price: 927.00 },
      { dimensions: "150×60×5 cm", price: 777.50 },
      { dimensions: "120×60×5 cm", price: 628.00 },
    ],
  },

  "biombo-acustico-cavalete": {
    basePrice: 247.00,
    unit: "un",
    note: "Referência 180×60×5 cm D32, outras medidas sob consulta",
  },

  // ── PORTAS & CORTINAS ─────────────────────────────────────────
  "cortina-acustica-snr96c": {
    basePrice: 364.00,
    unit: "m²",
    note: "Valor por m²; medidas finais e frete sob consulta",
  },

  "porta-acustica-dupla": {
    basePrice: 2579.45,
    unit: "un",
  },

  "porta-acustica-anti-panico": {
    basePrice: 2979.45,
    unit: "un",
  },

  "painel-isolamento-d96": {
    basePrice: 429.45,
    unit: "un",
  },

  // ── MATÉRIA-PRIMA ─────────────────────────────────────────────
  "la-de-rocha-d32": {
    basePrice: 34.25,
    unit: "m²",
  },

  "la-de-rocha-d64": {
    basePrice: 45.50,
    unit: "m²",
  },

  "la-de-rocha-d96": {
    basePrice: 56.75,
    unit: "m²",
  },

  "la-de-pet": {
    basePrice: 42.13,
    unit: "m²",
  },

  "membrana-borracha": {
    basePrice: 76.44,
    unit: "m²",
  },

  "tecidos-acusticos": {
    basePrice: 42.13,
    unit: "m²",
  },

  "carpete-acustico": {
    basePrice: 53.38,
    unit: "m²",
  },

  "piso-emborrachado": {
    basePrice: 104.00,
    unit: "m²",
  },

  "drywall": {
    basePrice: 49.44,
    unit: "m²",
  },

  "espuma-expansiva": {
    basePrice: 22.44,
    unit: "un",
    note: "Lata 500ml",
  },

  // ── ACESSÓRIOS & SUPORTES ─────────────────────────────────────
  "suportes-instalacao": {
    basePrice: 4.72,
    unit: "un",
    note: "Preço por componente individual",
  },

  "velcro-50mm": {
    basePrice: 8.38,
    unit: "metro",
  },

  "microfone-medicao": {
    basePrice: 1379.45,
    unit: "un",
  },

  "cadeiras-estudio": {
    basePrice: 654.45,
    unit: "un",
    note: "Cadeira de escritório a partir de R$ 624,45",
  },

  "tapetes-acusticos": {
    basePrice: 64.63,
    unit: "m²",
  },

  "kit-fixacao-acustica": {
    basePrice: 15.69,
    unit: "kit",
    sizes: [
      { dimensions: "1 fixador + 2 parafusos + 2 buchas", price: 15.69 },
      { dimensions: "2 fixadores + 4 parafusos + 4 buchas", price: 31.38 },
      { dimensions: "2 fixadores + 4 parafusos + 4 buchas + 2 cantoneiras", price: 40.82 },
      { dimensions: "4 fixadores + 8 parafusos + 8 buchas", price: 62.76 },
    ],
    note: "Valores proporcionais aos componentes do kit",
  },

  // ── KITS COMPLETOS ────────────────────────────────────────────
  "kit-estudio-classic": {
    basePrice: 1579.45,
    unit: "kit",
  },

  "kit-estudio-premium": {
    basePrice: 2879.45,
    unit: "kit",
  },

  "kit-estudio-pro": {
    basePrice: 5129.45,
    unit: "kit",
  },

  // ── SERVIÇOS ──────────────────────────────────────────────────
  "projeto-3d": {
    basePrice: 527.70,
    unit: "projeto",
  },

  "consultoria-tecnica": {
    basePrice: 236.18,
    unit: "hora",
  },

  "visita-tecnica": {
    basePrice: 179.93,
    unit: "visita",
  },

  "integracao-transportadora": {
    basePrice: 106.81,
    unit: "serviço",
  },

  // ── REVESTIMENTOS ─────────────────────────────────────────────
  "revestimento-ripado": {
    basePrice: 427.78,
    unit: "m²",
    note: "Referência por m², sob orçamento",
  },
};

/** Formata preço em R$ brasileiro */
export function formatPrice(value: number): string {
  if (value <= 0) return "Sob consulta";
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/** Retorna label de unidade amigável */
export function unitLabel(unit: string): string {
  const labels: Record<string, string> = {
    un: "/un",
    "m²": "/m²",
    metro: "/m",
    kit: "/kit",
    projeto: "",
    hora: "/hora",
    visita: "",
    serviço: "",
  };
  return labels[unit] ?? "";
}

/** Resolve a fixed-size quotation on the two face dimensions, never on length alone. */
export function priceForSize(pricing: ProductPricing | undefined, size?: { label: string; dimensions: string } | null): number {
  if (!pricing) return 0;
  if (size && (/sob medida/i.test(size.label) || /^até\b/i.test(size.dimensions))) return 0;
  if (!size || !pricing.sizes) return pricing.basePrice;
  const dimensions = (value: string): string | null => {
    const match = value.match(/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)/i);
    if (!match) return null;
    const factor = /\bcm\b/i.test(value) ? 10 : 1;
    return [Number(match[1].replace(",", ".")) * factor, Number(match[2].replace(",", ".")) * factor].sort((a,b)=>a-b).join("x");
  };
  const key = dimensions(size.dimensions);
  if (!key) return pricing.sizes.find(sp => sp.dimensions.trim().toLowerCase() === size.dimensions.trim().toLowerCase())?.price ?? 0;
  return pricing.sizes.find(sp => dimensions(sp.dimensions) === key)?.price ?? 0;
}
