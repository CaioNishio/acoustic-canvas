// ─── TABELA DE PREÇOS (gerada a partir da planilha PRECOS_COMPLETOS) ──────────
// Todos os valores em R$ (preço sugerido)
// Última revisão: 24/12/2026 — reajuste geral de 10% aprovado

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
    basePrice: 114.40,
    unit: "un",
    sizes: [
      { dimensions: "600×600×50 mm", price: 114.40 },
      { dimensions: "800×600×50 mm", price: 128.54 },
      { dimensions: "1000×600×50 mm", price: 142.67 },
      { dimensions: "1200×600×50 mm", price: 164.67 },
      { dimensions: "1500×600×50 mm", price: 208.67 },
      { dimensions: "1800×600×50 mm", price: 230.47 },
      { dimensions: "2000×600×50 mm", price: 252.42 },
    ],
    note: "Sob medida: consultar",
  },

  "painel-acustico-snr6450": {
    basePrice: 169.40,
    unit: "un",
    sizes: [
      { dimensions: "600×600×50 mm", price: 169.40 },
      { dimensions: "800×600×50 mm", price: 171.44 },
      { dimensions: "1000×600×50 mm", price: 173.47 },
      { dimensions: "1200×600×50 mm", price: 197.67 },
      { dimensions: "1500×600×50 mm", price: 230.12 },
      { dimensions: "1800×600×50 mm", price: 269.54 },
      { dimensions: "2000×600×50 mm", price: 295.82 },
    ],
    note: "Sob medida: consultar",
  },

  "painel-acustico-snr3225-slim": {
    basePrice: 103.40,
    unit: "un",
  },

  "painel-moldura-madeira": {
    basePrice: 147.40,
    unit: "un",
    sizes: [
      { dimensions: "600×600 mm", price: 147.40 },
      { dimensions: "800×600 mm", price: 172.54 },
      { dimensions: "1000×600 mm", price: 197.67 },
      { dimensions: "1200×600 mm", price: 230.67 },
    ],
    note: "Moldura proporcional à área; outros tamanhos sob consulta",
  },

  "painel-imagem-plotada": {
    basePrice: 158.40,
    unit: "un",
  },

  "painel-mdf-vazado": {
    basePrice: 169.40,
    unit: "un",
  },

  // ── PAINÉIS ESPECIAIS ─────────────────────────────────────────
  "painel-hexagonal": {
    basePrice: 136.40,
    unit: "un",
  },

  "painel-circle-360": {
    basePrice: 147.40,
    unit: "un",
  },

  "painel-triangular-3s": {
    basePrice: 125.40,
    unit: "un",
  },

  "painel-led-rgb": {
    basePrice: 171.60,
    unit: "un",
  },

  "painel-led-fosco": {
    basePrice: 160.60,
    unit: "un",
  },

  "hexagono-led-decorativo": {
    basePrice: 114.40,
    unit: "un",
  },

  "reflexive-panels": {
    basePrice: 193.60,
    unit: "un",
  },

  // ── NUVENS ACÚSTICAS ──────────────────────────────────────────
  "nuvem-acustica-snr3250": {
    basePrice: 202.40,
    unit: "un",
    sizes: [
      { dimensions: "1200×600×50 mm", price: 202.40 },
      { dimensions: "1200×1200×50 mm", price: 329.21 },
    ],
    note: "Medidas especiais sob consulta",
  },

  // ── BASS TRAPS ────────────────────────────────────────────────
  "bass-trap-corner-3s-snr6430": {
    basePrice: 264.00,
    unit: "un",
  },

  "bass-trap-membrana-snr6420": {
    basePrice: 323.90,
    unit: "un",
  },

  // ── DIFUSORES ─────────────────────────────────────────────────
  "difusor-qrd": {
    basePrice: 373.40,
    unit: "un",
  },

  "difusor-skyline": {
    basePrice: 356.90,
    unit: "un",
  },

  "difusor-bidimensional": {
    basePrice: 378.90,
    unit: "un",
  },

  // ── BAFFLES & FORROS ──────────────────────────────────────────
  "baffles-acusticos": {
    basePrice: 114.40,
    unit: "un",
  },

  "forro-acustico-modular": {
    basePrice: 102.03,
    unit: "m²",
  },

  // ── BIOMBOS ACÚSTICOS ─────────────────────────────────────────
  "biombo-acustico-retratil": {
    basePrice: 690.80,
    unit: "un",
    sizes: [
      { dimensions: "180×60×5 cm", price: 1019.70 },
      { dimensions: "150×60×5 cm", price: 855.25 },
      { dimensions: "120×60×5 cm", price: 690.80 },
    ],
  },

  "biombo-acustico-cavalete": {
    basePrice: 271.70,
    unit: "un",
    note: "Referência 180×60×5 cm D32, outras medidas sob consulta",
  },

  // ── PORTAS & CORTINAS ─────────────────────────────────────────
  "cortina-acustica-snr96c": {
    basePrice: 400.40,
    unit: "m²",
    note: "Valor por m²; medidas finais e frete sob consulta",
  },

  "porta-acustica-dupla": {
    basePrice: 2837.40,
    unit: "un",
  },

  "porta-acustica-anti-panico": {
    basePrice: 3277.40,
    unit: "un",
  },

  "painel-isolamento-d96": {
    basePrice: 472.40,
    unit: "un",
  },

  // ── MATÉRIA-PRIMA ─────────────────────────────────────────────
  "la-de-rocha-d32": {
    basePrice: 37.68,
    unit: "m²",
  },

  "la-de-rocha-d64": {
    basePrice: 50.05,
    unit: "m²",
  },

  "la-de-rocha-d96": {
    basePrice: 62.43,
    unit: "m²",
  },

  "la-de-pet": {
    basePrice: 46.34,
    unit: "m²",
  },

  "membrana-borracha": {
    basePrice: 84.08,
    unit: "m²",
  },

  "tecidos-acusticos": {
    basePrice: 46.34,
    unit: "m²",
  },

  "carpete-acustico": {
    basePrice: 58.72,
    unit: "m²",
  },

  "piso-emborrachado": {
    basePrice: 114.40,
    unit: "m²",
  },

  "drywall": {
    basePrice: 54.38,
    unit: "m²",
  },

  "espuma-expansiva": {
    basePrice: 24.68,
    unit: "un",
    note: "Lata 500ml",
  },

  // ── ACESSÓRIOS & SUPORTES ─────────────────────────────────────
  "suportes-instalacao": {
    basePrice: 5.19,
    unit: "un",
    note: "Preço por componente individual",
  },

  "velcro-50mm": {
    basePrice: 9.22,
    unit: "metro",
  },

  "microfone-medicao": {
    basePrice: 1517.40,
    unit: "un",
  },

  "cadeiras-estudio": {
    basePrice: 719.90,
    unit: "un",
    note: "Cadeira de escritório a partir de R$ 719,90",
  },

  "tapetes-acusticos": {
    basePrice: 71.09,
    unit: "m²",
  },

  "kit-fixacao-acustica": {
    basePrice: 17.26,
    unit: "kit",
    sizes: [
      { dimensions: "1 fixador + 2 parafusos + 2 buchas", price: 17.26 },
      { dimensions: "2 fixadores + 4 parafusos + 4 buchas", price: 34.52 },
      { dimensions: "2 fixadores + 4 parafusos + 4 buchas + 2 cantoneiras", price: 44.90 },
      { dimensions: "4 fixadores + 8 parafusos + 8 buchas", price: 69.04 },
    ],
    note: "Valores proporcionais aos componentes do kit",
  },

  // ── KITS COMPLETOS ────────────────────────────────────────────
  "kit-estudio-classic": {
    basePrice: 1737.40,
    unit: "kit",
  },

  "kit-estudio-premium": {
    basePrice: 3167.40,
    unit: "kit",
  },

  "kit-estudio-pro": {
    basePrice: 5642.40,
    unit: "kit",
  },

  // ── SERVIÇOS ──────────────────────────────────────────────────
  "projeto-3d": {
    basePrice: 580.47,
    unit: "projeto",
  },

  "consultoria-tecnica": {
    basePrice: 259.80,
    unit: "hora",
  },

  "visita-tecnica": {
    basePrice: 197.92,
    unit: "visita",
  },

  "integracao-transportadora": {
    basePrice: 117.49,
    unit: "serviço",
  },

  // ── REVESTIMENTOS ─────────────────────────────────────────────
  "revestimento-ripado": {
    basePrice: 470.56,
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
