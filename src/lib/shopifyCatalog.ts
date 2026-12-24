/**
 * Ponte entre o catalogo LOCAL do site (src/data/products.ts, indexado por `slug`)
 * e o catalogo da loja Shopify `bpzhui-ce.myshopify.com` (indexado por `handle`).
 *
 * Por que existe: o site nasceu com um catalogo proprio (usado pela calculadora,
 * pelas paginas /produtos e /solucoes) e ganhou depois uma loja Shopify separada
 * em /loja. Os dois nunca se falaram — um produto recomendado pela calculadora
 * nao virava item de carrinho. Este mapa e a costura entre os dois mundos.
 *
 * Por que mapear por HANDLE e nao por variantId: o handle e estavel, legivel e
 * conferivel a olho; o variantId muda se o produto for recriado na Shopify e
 * quebraria silenciosamente. O variantId e resolvido em runtime, sob demanda,
 * reusando PRODUCT_BY_HANDLE_QUERY.
 *
 * Conferido contra o cadastro de 24/12/2026: 51 produtos importados como rascunhos.
 * Os itens sob orçamento não são compráveis por unidade fixa; demais handles
 * correspondem ao manifesto de importação. Disponibilidade depende da publicação Headless.
 */

/** Slugs do catalogo local. Fonte: src/data/products.ts (campo `slug`). */
export type LocalProductSlug =
  | 'painel-acustico-snr3250'
  | 'painel-acustico-snr6450'
  | 'painel-acustico-snr3225-slim'
  | 'painel-moldura-madeira'
  | 'painel-imagem-plotada'
  | 'painel-mdf-vazado'
  | 'painel-hexagonal'
  | 'painel-circle-360'
  | 'painel-triangular-3s'
  | 'painel-led-rgb'
  | 'painel-led-fosco'
  | 'hexagono-led-decorativo'
  | 'reflexive-panels'
  | 'nuvem-acustica-snr3250'
  | 'bass-trap-corner-3s-snr6430'
  | 'bass-trap-membrana-snr6420'
  | 'difusor-qrd'
  | 'difusor-skyline'
  | 'difusor-bidimensional'
  | 'baffles-acusticos'
  | 'forro-acustico-modular'
  | 'biombo-acustico-retratil'
  | 'biombo-acustico-cavalete'
  | 'cortina-acustica-snr96c'
  | 'porta-acustica-dupla'
  | 'porta-acustica-anti-panico'
  | 'painel-isolamento-d96'
  | 'la-de-rocha-d32'
  | 'la-de-rocha-d64'
  | 'la-de-rocha-d96'
  | 'la-de-pet'
  | 'membrana-borracha'
  | 'tecidos-acusticos'
  | 'carpete-acustico'
  | 'piso-emborrachado'
  | 'drywall'
  | 'espuma-expansiva'
  | 'suportes-instalacao'
  | 'velcro-50mm'
  | 'microfone-medicao'
  | 'cadeiras-estudio'
  | 'tapetes-acusticos'
  | 'kit-estudio-classic'
  | 'kit-estudio-premium'
  | 'kit-estudio-pro'
  | 'projeto-3d'
  | 'consultoria-tecnica'
  | 'visita-tecnica'
  | 'integracao-transportadora'
  | 'revestimento-ripado'
  | 'kit-fixacao-acustica';

/** Motivo pelo qual um produto local nao tem contraparte comprável na Shopify. */
export type UnmappedReason =
  /** Ainda nao publicado na loja — candidato natural a ser cadastrado. */
  | 'nao-publicado'
  /** Servico ou item sob medida: preco depende de projeto, nao vende por carrinho. */
  | 'sob-orcamento';

export interface ShopifyLink {
  /** Handle do produto na loja bpzhui-ce.myshopify.com. */
  handle: string;
  /**
   * SKU da variante na Shopify, quando existe. Serve de conferencia humana:
   * se o handle mudar, o SKU denuncia o descasamento.
   */
  sku: string | null;
}

/**
 * Mapa TOTAL: todo slug local aparece aqui. `null` significa "conscientemente
 * sem contraparte na Shopify" e carrega o motivo em UNMAPPED_REASON.
 *
 * O tipo `Record<LocalProductSlug, ...>` e proposital: se alguem adicionar um
 * produto em products.ts e esquecer desta tabela, o TypeScript acusa. Um mapa
 * parcial deixaria o esquecimento passar em silencio.
 */
export const SHOPIFY_CATALOG_MAP: Record<LocalProductSlug, ShopifyLink | null> = {
  'painel-acustico-snr3250': { handle: 'painel-acustico-snr3250-la-de-rocha-50mm-absorcao-sob-medida', sku: 'SNR3250-600-600-MM-009' },
  'painel-acustico-snr6450': { handle: 'painel-acustico-snr6450', sku: 'SNR-PAINEL-ACUSTICO-SNR6450-600-600-MM-009' },
  'painel-acustico-snr3225-slim': { handle: 'painel-acustico-snr3225-slim', sku: 'SNR-PAINEL-ACUSTICO-SNR3225-SLIM-009' },
  'painel-moldura-madeira': { handle: 'painel-acustico-com-moldura-de-madeira-acabamento-premium', sku: 'PAINEL-MOLDURA-MADEIRA-600-600-MM-009' },
  'painel-imagem-plotada': null,
  'painel-mdf-vazado': { handle: 'painel-acustico-mdf-vazado-absorcao-com-estetica-de-madeira', sku: 'PAINEL-MDF-VAZADO-009' },
  'painel-hexagonal': { handle: 'painel-acustico-hexagonal-mosaico-decorativo-absorvente', sku: 'PAINEL-HEXAGONAL-009' },
  'painel-circle-360': { handle: 'painel-acustico-circular-circle-360-absorcao-decorativa', sku: 'SNR3250-360-009' },
  'painel-triangular-3s': { handle: 'painel-triangular-3s', sku: 'SNR-PAINEL-TRIANGULAR-3S-009' },
  'painel-led-rgb': { handle: 'painel-led-rgb', sku: 'SNR-PAINEL-LED-RGB-009' },
  'painel-led-fosco': { handle: 'painel-led-fosco', sku: 'SNR-PAINEL-LED-FOSCO-009' },
  'hexagono-led-decorativo': { handle: 'hexagono-acustico-led-suspenso-modulo-decorativo-para-teto', sku: 'HEXAGONO-LED-DECORATIVO' },
  'reflexive-panels': { handle: 'painel-reflexivo-acustico-em-madeira-direcionamento-sonoro', sku: 'REFLEXIVE-PANELS-W01' },
  'nuvem-acustica-snr3250': { handle: 'nuvem-acustica-snr3250-suspensa-absorcao-dupla-face-para-teto', sku: 'NUVEM-SNR3250-1200-600-MM-009' },
  'bass-trap-corner-3s-snr6430': { handle: 'bass-trap-corner-3s-snr6430-controle-de-graves-e-modos-de-sala', sku: 'SNR6430-009' },
  'bass-trap-membrana-snr6420': { handle: 'bass-trap-membrana-snr6420', sku: 'SNR-BASS-TRAP-MEMBRANA-SNR6420-009' },
  'difusor-qrd': { handle: 'difusor-acustico-qrd-em-madeira-espalhamento-unidimensional', sku: 'DIFUSOR-QRD-W01' },
  'difusor-skyline': { handle: 'difusor-acustico-skyline-3d-difusao-bidimensional-em-madeira', sku: 'DIFUSOR-SKYLINE-W01' },
  'difusor-bidimensional': { handle: 'difusor-acustico-bidimensional-espalhamento-em-dois-eixos', sku: 'DIFUSOR-BIDIMENSIONAL-W01' },
  'baffles-acusticos': { handle: 'baffle-acustico-suspenso-vertical-absorcao-para-teto-exposto', sku: 'BAFFLES-ACUSTICOS-009' },
  'forro-acustico-modular': null,
  'biombo-acustico-retratil': { handle: 'biombo-acustico-retratil', sku: 'SNR-BIOMBO-ACUSTICO-RETRATIL-180-60-5-CM-CADA-FOLHA-009' },
  'biombo-acustico-cavalete': { handle: 'biombo-acustico-cavalete-divisoria-acustica-independente', sku: 'BIOMBO-ACUSTICO-CAVALETE-009' },
  'cortina-acustica-snr96c': null,
  'porta-acustica-dupla': null,
  'porta-acustica-anti-panico': null,
  'painel-isolamento-d96': { handle: 'painel-isolamento-d96', sku: 'SNR-PAINEL-ISOLAMENTO-D96' },
  'la-de-rocha-d32': null,
  'la-de-rocha-d64': null,
  'la-de-rocha-d96': null,
  'la-de-pet': null,
  'membrana-borracha': null,
  'tecidos-acusticos': null,
  'carpete-acustico': null,
  'piso-emborrachado': null,
  'drywall': null,
  'espuma-expansiva': { handle: 'espuma-expansiva', sku: 'SNR-ESPUMA-EXPANSIVA' },
  'suportes-instalacao': { handle: 'kit-de-suporte-universal-fixacao-de-paineis-acusticos', sku: 'SUPORTES-INSTALACAO' },
  'velcro-50mm': null,
  'microfone-medicao': { handle: 'microfone-de-medicao-acustica-analise-de-rt60-e-resposta-da-sala', sku: 'MICROFONE-MEDICAO' },
  'cadeiras-estudio': { handle: 'cadeiras-estudio', sku: 'SNR-CADEIRAS-ESTUDIO' },
  'tapetes-acusticos': null,
  'kit-estudio-classic': { handle: 'kit-estudio-classic', sku: 'SNR-KIT-ESTUDIO-CLASSIC-009' },
  'kit-estudio-premium': { handle: 'kit-estudio-premium', sku: 'SNR-KIT-ESTUDIO-PREMIUM-009' },
  'kit-estudio-pro': { handle: 'kit-estudio-pro', sku: 'SNR-KIT-ESTUDIO-PRO-009' },
  'projeto-3d': null,
  'consultoria-tecnica': null,
  'visita-tecnica': null,
  'integracao-transportadora': null,
  'revestimento-ripado': null,
  'kit-fixacao-acustica': { handle: 'kit-de-fixacao-acustica-fixador-dentado-bucha-e-parafuso', sku: 'KIT-FIXACAO-ACUSTICA-1-FIXADOR-2-PARAFUSOS-2-BUCHAS' },
};

export const UNMAPPED_REASON: Partial<Record<LocalProductSlug, UnmappedReason>> = {
  'painel-imagem-plotada': 'sob-orcamento',
  'forro-acustico-modular': 'sob-orcamento',
  'cortina-acustica-snr96c': 'sob-orcamento',
  'porta-acustica-dupla': 'sob-orcamento',
  'porta-acustica-anti-panico': 'sob-orcamento',
  'la-de-rocha-d32': 'sob-orcamento',
  'la-de-rocha-d64': 'sob-orcamento',
  'la-de-rocha-d96': 'sob-orcamento',
  'la-de-pet': 'sob-orcamento',
  'membrana-borracha': 'sob-orcamento',
  'tecidos-acusticos': 'sob-orcamento',
  'carpete-acustico': 'sob-orcamento',
  'piso-emborrachado': 'sob-orcamento',
  'drywall': 'sob-orcamento',
  'velcro-50mm': 'sob-orcamento',
  'tapetes-acusticos': 'sob-orcamento',
  'projeto-3d': 'sob-orcamento',
  'consultoria-tecnica': 'sob-orcamento',
  'visita-tecnica': 'sob-orcamento',
  'integracao-transportadora': 'sob-orcamento',
  'revestimento-ripado': 'sob-orcamento',
};

/** Handle da Shopify para um slug local, ou null se nao houver contraparte. */
export function shopifyHandleFor(slug: string): string | null {
  const link = SHOPIFY_CATALOG_MAP[slug as LocalProductSlug];
  return link ? link.handle : null;
}

/** true quando o produto local pode virar item de carrinho na Shopify. */
export function isPurchasable(slug: string): boolean {
  return shopifyHandleFor(slug) !== null;
}

/**
 * Por que o produto nao e comprável. `undefined` quando ele E comprável ou
 * quando o slug nem existe no catalogo local.
 */
export function unmappedReasonFor(slug: string): UnmappedReason | undefined {
  return UNMAPPED_REASON[slug as LocalProductSlug];
}

/** Slugs locais que hoje tem contraparte na Shopify. Util em testes e auditorias. */
export function purchasableSlugs(): LocalProductSlug[] {
  return (Object.keys(SHOPIFY_CATALOG_MAP) as LocalProductSlug[]).filter((slug) =>
    Boolean(SHOPIFY_CATALOG_MAP[slug]),
  );
}
