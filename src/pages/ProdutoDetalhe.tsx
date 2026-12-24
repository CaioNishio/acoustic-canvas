import CatalogProductImage from "@/components/sonar/CatalogProductImage";
import { Component, useState, useEffect, lazy, Suspense, type ReactNode } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Download, Check, Volume2, Ruler, Palette, Wrench, LayoutGrid, Target, Shield, ChevronDown, CheckCircle, Flame, Droplets, FlaskConical, Bug, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Layout from "@/components/layout/Layout";
import ProductCard from "@/components/shared/ProductCard";
import AcousticInfoGraphic from "@/components/shared/AcousticInfoGraphic";
import AbsorptionChart from "@/components/shared/AbsorptionChart";
import { products, type ProductColor } from "@/data/products";
import { reviewedGalleryFor } from "@/data/reviewedProductGalleries";
import { productPrices, formatPrice, unitLabel, priceForSize } from "@/data/productPrices";
import { useQuoteCart } from "@/contexts/QuoteCartContext";
import { useShopifyCatalogMedia } from "@/hooks/useShopifyCatalogMedia";
import { useShopifyPurchase } from "@/hooks/useShopifyPurchase";

const Product3DViewer = lazy(() => import("@/components/shared/Product3DViewer"));

class Product3DBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div className="glass-card rounded-2xl p-6 text-sm text-muted-foreground">Visualização 3D indisponível neste dispositivo. As fotos e especificações continuam disponíveis.</div>;
    return this.props.children;
  }
}

const highlightIcons: Record<string, React.ElementType> = {
  waveform: Volume2,
  ruler: Ruler,
  palette: Palette,
  tool: Wrench,
  layout: LayoutGrid,
  target: Target
};

const propertyIcons: Record<string, React.ElementType> = {
  "Térmicas": Flame,
  "Acústicas": Volume2,
  "Comportamento à Água": Droplets,
  "Inércia Química": FlaskConical
};

export default function ProdutoDetalhePage() {
  const { slug } = useParams();
  const product = products.find((p) => p.slug === slug);
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [mainImage, setMainImage] = useState(0);
  useEffect(() => setMainImage(0), [slug]);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const { addItem } = useQuoteCart();
  const { contentFor } = useShopifyCatalogMedia();

  // Auto-select first size on mount
  const pricing = product ? productPrices[product?.slug || ""] : undefined;
  const shopifyContent = product ? contentFor(product.slug) : undefined;
  const displayName = shopifyContent?.title || product?.name || "";
  const displayLongDescription = shopifyContent?.description || product?.longDescription || "";
  // A galeria revisada não importa mídias não verificadas do Shopify nem imagens genéricas.
  const gallery = product?.gallery ?? [];
  const productImage = gallery[0] ?? "";
  const productPhotoCount = product ? reviewedGalleryFor(product.slug).product.length : 0;
  const currentImageIndex = mainImage < gallery.length ? mainImage : 0;
  const [selectedSize, setSelectedSize] = useState<string | null>(() => {
    if (product?.sizes && product.sizes.length > 0) return product.sizes[0].label;
    return null;
  });

  // Match both face dimensions; custom dimensions require quotation.
  const selectedSizeData = product?.sizes?.find((s) => s.label === selectedSize) ?? product?.sizes?.[0];
  const customSize = Boolean(selectedSizeData && /sob medida|^até/i.test(selectedSizeData.label + " " + selectedSizeData.dimensions));
  const activePrice = priceForSize(pricing, selectedSizeData);
  const customQuote = customSize || slug === "cortina-acustica-snr96c" || slug === "painel-imagem-plotada" || slug === "revestimento-ripado";
  const shopify = useShopifyPurchase(slug ?? "", {
    dimensions: selectedSizeData?.dimensions,
    color: selectedColor?.name,
    price: activePrice > 0 ? activePrice : undefined,
  });

  if (!product) {
    return (
      <Layout>
        <div className="section-padding text-center">
          <p className="text-muted-foreground">Produto não encontrado.</p>
          <Link to="/produtos" className="text-primary mt-4 inline-block">Voltar aos produtos</Link>
        </div>
      </Layout>);

  }

  const related = products.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 3);

  return (
    <Layout>
      <section className="relative bg-[#fbfcfe] py-6 sm:py-8 lg:py-10">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <Link to="/produtos?catalogo=1" className="mb-5 inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[.1em] text-[#526783] hover:text-[#073b82]">
            <ArrowLeft size={14} /> Voltar aos produtos
          </Link>

          <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(25rem,.85fr)] xl:gap-10">
            {/* Gallery */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="grid gap-3 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
              <div className="order-1 overflow-hidden rounded-xl border border-[#dce3ec] bg-white shadow-[0_18px_60px_rgba(6,33,73,.08)] sm:order-2">
                {productImage ? <>
                  <CatalogProductImage slug={product.slug}
                    src={gallery[currentImageIndex] || productImage}
                    alt={displayName}
                    className={`aspect-[1.12/1] w-full ${currentImageIndex < productPhotoCount ? "bg-white object-contain p-8" : "object-cover"}`}
                  />
                  <p className="px-3 py-2 text-xs text-[#526783] text-center">{currentImageIndex < productPhotoCount ? "Imagem de catálogo" : "Referência de aplicação"}</p>
                </> : <div className="aspect-[1.12/1] flex items-center justify-center p-6 text-center text-muted-foreground text-sm">Fotos específicas em atualização.</div>}
              </div>
              {gallery.length > 1 &&
              <div className="order-2 grid grid-cols-4 gap-2 sm:order-1 sm:grid-cols-1 sm:content-start">
                  {gallery.map((img, i) =>
                <button
                  key={i}
                  onClick={() => setMainImage(i)}
                  className={`overflow-hidden rounded-lg border bg-white transition-all ${currentImageIndex === i ? "border-[#0b3f91] ring-1 ring-[#0b3f91]" : "border-[#dce3ec] opacity-75 hover:opacity-100"}`}>

                      <CatalogProductImage slug={product.slug} src={img} alt="" className={`w-full aspect-square ${i < productPhotoCount ? "object-contain" : "object-cover"}`} loading="lazy" />
                    </button>
                )}
                </div>
              }
            </motion.div>

            {/* Info */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col">
              <div className="inline-block self-start text-xs font-semibold uppercase tracking-[.12em] text-[#0b3f91]">
                {product.category}
              </div>
              <h1 className="mt-3 max-w-[18ch] font-display text-3xl font-semibold leading-[1.02] tracking-[-.035em] text-[#082c68] md:text-5xl">{displayName}</h1>

              {/* Preço dinâmico */}
              {pricing && pricing.basePrice > 0 && (
                <motion.div
                  key={activePrice}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="mt-4 rounded-xl border border-[#dce3ec] bg-white p-4"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-primary">{formatPrice(activePrice)}</span>
                    <span className="text-sm text-muted-foreground">{activePrice > 0 ? unitLabel(pricing.unit) : ""}</span>
                  </div>
                  {activePrice > 0 && selectedSizeData && pricing.sizes && pricing.sizes.length > 1 && (
                    <p className="text-xs text-muted-foreground mt-1">Preço para o tamanho selecionado</p>
                  )}
                </motion.div>
              )}

              <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-[#536783]">{product.description}</p>

              {/* Size Selector */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-display font-semibold text-sm mb-3 flex items-center gap-2">
                    <Ruler size={14} className="text-primary" /> Selecione o Tamanho
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {product.sizes.map((size) => {
                      const sizePrice = priceForSize(pricing, size);
                      const isActive = selectedSizeData?.label === size.label;
                      return (
                        <button
                          key={size.label}
                          onClick={() => setSelectedSize(size.label)}
                          className={`relative px-4 py-3 border-2 rounded-xl text-center transition-all duration-200 ${isActive ? "border-primary bg-primary/5 shadow-md shadow-primary/10 scale-[1.02]" : "border-border hover:border-primary/40 hover:bg-muted/50"}`}
                        >
                          {isActive && (
                            <span className="absolute top-1.5 right-1.5">
                              <Check size={12} className="text-primary" />
                            </span>
                          )}
                          <p className="text-xs font-bold text-foreground">{size.label}</p>
                          <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{size.dimensions}</p>
                          {sizePrice > 0 ? (
                            <p className={`text-xs font-bold mt-1.5 ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                              {formatPrice(sizePrice)}
                            </p>
                          ) : (
                            <p className="text-xs font-medium mt-1.5 text-muted-foreground">Sob consulta</p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Color Selector */}
              {product.colors && product.colors.length > 0 &&
              <div className="mt-8">
                  <h3 className="font-display font-semibold text-lg mb-3 flex items-center gap-2">
                    Cores Disponíveis
                    {selectedColor &&
                  <span className="text-sm font-normal text-muted-foreground">— {selectedColor.name}</span>
                  }
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((color) =>
                  <button
                    key={color.name}
                    onClick={() => setSelectedColor(selectedColor?.name === color.name ? null : color)}
                    className="relative group/color"
                    title={`${color.code ? color.code + ' — ' : ''}${color.name}`}>

                        <span
                      className="block w-10 h-10 rounded-lg border-2 transition-all hover:scale-110"
                      style={{
                        backgroundColor: color.hex,
                        borderColor: selectedColor?.name === color.name ? "hsl(var(--primary))" : "hsl(var(--border))"
                      }} />

                        {selectedColor?.name === color.name &&
                    <Check size={16} className="absolute inset-0 m-auto" style={{ color: ["Branco", "Cinza Claro", "Natural", "Carvalho Claro", "Cinza Pérola", "Bege Claro", "Rosa Claro", "Pêssego"].includes(color.name) ? "#333" : "#fff" }} />
                    }
                        {color.code &&
                    <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] text-muted-foreground font-mono opacity-0 group-hover/color:opacity-100 transition-opacity whitespace-nowrap">
                            {color.code}
                          </span>
                    }
                      </button>
                  )}
                  </div>
                </div>
              }

              {/* Specs */}
              <div className="mt-8">
                <h3 className="font-display font-semibold text-lg mb-3">Especificações Técnicas</h3>
                <div className="glass-card rounded-xl overflow-hidden divide-y divide-border">
                  {product.specs.map((s) =>
                  <div key={s.label} className="flex justify-between px-5 py-3.5 text-sm">
                      <span className="text-muted-foreground">{s.label}</span>
                      <span className="font-semibold text-foreground">{s.value}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions
                  Regra centralizada: preco > 0 acumula num orcamento real
                  (QuoteCartContext, com quantidade e subtotal) — e a excecao que
                  mantem "Adicionar ao Orcamento" como rotulo legitimo, nao
                  redundante. Preco <= 0 ("Sob consulta") nao tem valor para
                  acumular, entao mostra so o caminho direto ao formulario. As
                  duas acoes nunca aparecem juntas para o mesmo produto. */}
              <div className="flex flex-wrap gap-3 mt-8">
                {shopify.status === "disponivel" && !customQuote && (
                  <button
                    onClick={() => shopify.addToCart(1)}
                    disabled={shopify.isAddingToCart}
                    className="px-8 py-3.5 bg-[hsl(var(--snr-orange))] text-white font-semibold rounded-lg hover:brightness-95 transition-all inline-flex items-center gap-2 shadow-lg shadow-[hsl(var(--snr-orange))]/20 disabled:opacity-60"
                  >
                    <ShoppingBag size={16} /> Adicionar ao Carrinho
                  </button>
                )}
                {shopify.status === "esgotado" && (
                  <button
                    disabled
                    className="px-8 py-3.5 bg-muted text-muted-foreground font-semibold rounded-lg inline-flex items-center gap-2 cursor-not-allowed"
                  >
                    Esgotado no momento
                  </button>
                )}
                {activePrice > 0 && !customQuote ? (
                  <button
                    onClick={() => {
                      const selectedSizeData = product.sizes?.find((s) => s.label === selectedSize);
                      addItem({
                        slug: product.slug,
                        name: displayName,
                        image: productImage,
                        size: selectedSizeData?.dimensions || undefined,
                        color: selectedColor?.name || undefined,
                        colorHex: selectedColor?.hex || undefined,
                        unitPrice: activePrice,
                        unit: pricing?.unit || "un"
                      });
                    }}
                    className="px-8 py-3.5 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors inline-flex items-center gap-2 shadow-lg shadow-primary/20">
                    <ShoppingBag size={16} /> Adicionar ao Orçamento
                  </button>
                ) : (
                  <Link
                    to="/orcamento"
                    className="px-8 py-3.5 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors inline-flex items-center gap-2 shadow-lg shadow-primary/20">
                    Solicitar Orçamento <ArrowRight size={16} />
                  </Link>
                )}
                <button className="px-6 py-3.5 border-2 border-border text-foreground rounded-lg text-sm font-semibold hover:bg-muted transition-colors inline-flex items-center gap-2">
                  <Download size={16} /> Ficha Técnica
                </button>
              </div>

              {/* Certifications */}
              {product.certifications && product.certifications.length > 0 &&
              <div className="flex flex-wrap items-center gap-3 mt-6 pt-6 border-t border-border">
                  {product.certifications.map((cert) =>
                <span key={cert} className="px-3 py-1.5 bg-card border border-border rounded-md text-[10px] font-mono font-semibold text-muted-foreground">
                      {cert}
                    </span>
                )}
                </div>
              }
            </motion.div>
          </div>

          {product.highlights && product.highlights.length > 0 && (
            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-[#dce3ec] pt-6 md:grid-cols-3 lg:grid-cols-6">
              {product.highlights.map((highlight) => {
                const Icon = highlightIcons[highlight.icon] || Volume2;
                return (
                  <div key={highlight.title} className="rounded-xl border border-[#dce3ec] bg-white p-4">
                    <Icon size={19} className="text-[#0b3f91]" />
                    <p className="mt-3 text-xs font-semibold leading-tight text-[#082c68]">{highlight.title}</p>
                    <p className="mt-1 text-[10px] leading-relaxed text-[#64748b]">{highlight.desc}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* 3D Viewer Section */}
          <div className="mt-16">
            <Product3DBoundary key={product.slug}>
              <Suspense fallback={null}>
                <Product3DViewer product={product} selectedColor={selectedColor} />
              </Suspense>
            </Product3DBoundary>
          </div>

          {/* Performance Section — GIK style */}
          <div className="mt-20">
            <div className="text-center mb-10">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                Performance em que Você Pode <em className="text-primary not-italic">Confiar</em>
              </h2>
              <p className="text-muted-foreground mt-3 max-w-2xl mx-auto text-sm">
                Os dados abaixo são exibidos somente quando constam na ficha técnica cadastrada para este modelo.
              </p>
            </div>

            {/* Absorption chart & table */}
            {product.absorptionTable && product.absorptionTable.length > 0 &&
            <AbsorptionChart data={product.absorptionTable} />
            }

            {/* Acoustic Infographic (NRC gauge, spectrum) */}
            <AcousticInfoGraphic specs={product.specs} />
          </div>

          {/* Long Description — GIK editorial style */}
          {displayLongDescription &&
          <div className="mt-20">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
                    Painel Compacto. <em className="text-primary not-italic">Grande Impacto.</em>
                  </h2>
                  {displayLongDescription.split("\n\n").map((p, i) =>
                <p key={i} className="text-muted-foreground mt-4 leading-relaxed">{p}</p>
                )}
                </motion.div>
                <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="rounded-xl overflow-hidden">
                  {productImage && <CatalogProductImage slug={product.slug} src={gallery[productPhotoCount] || gallery[1] || productImage} alt="" className="w-full aspect-[4/3] object-cover" loading="lazy" />}
                </motion.div>
              </div>
            </div>
          }

          {/* Advantages & Properties */}
          {(product.advantages || product.properties) &&
          <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-12">
              {/* Advantages */}
              {product.advantages &&
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                  <h3 className="font-display text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                    <CheckCircle size={22} className="text-primary" /> Vantagens
                  </h3>
                  <div className="space-y-3">
                    {product.advantages.map((adv) =>
                <div key={adv} className="flex items-start gap-3 glass-card rounded-lg px-4 py-3">
                        <Check size={16} className="text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">{adv}</span>
                      </div>
                )}
                  </div>
                </motion.div>
            }

              {/* Properties */}
              {product.properties &&
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                  <h3 className="font-display text-xl font-bold text-foreground mb-6">Propriedades Típicas</h3>
                  <div className="space-y-4">
                    {product.properties.map((prop) => {
                  const Icon = propertyIcons[prop.title] || Shield;
                  return (
                    <div key={prop.title} className="glass-card rounded-xl p-5">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <Icon size={16} className="text-primary" />
                            </div>
                            <h4 className="font-display font-semibold text-foreground">{prop.title}</h4>
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">{prop.text}</p>
                        </div>);

                })}
                  </div>
                </motion.div>
            }
            </div>
          }

          {/* Materials */}
          <div className="mt-20">
            <h3 className="font-display text-xl font-bold text-foreground mb-6">Composição & Materiais</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {product.materials.map((m) =>
              <div key={m} className="flex items-center gap-3 text-sm text-foreground glass-card rounded-lg px-5 py-4">
                  <span className="w-2.5 h-2.5 bg-primary rounded-full flex-shrink-0" /> {m}
                </div>
              )}
            </div>
          </div>

          {/* Gallery mosaic — GIK style */}
          {gallery.length > productPhotoCount &&
          <div className="mt-20">
              <h3 className="font-display text-xl font-bold text-foreground mb-6">Referências de Aplicação</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {gallery.slice(productPhotoCount).map((img, i) =>
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-xl overflow-hidden group cursor-pointer"
                onClick={() => setMainImage(productPhotoCount + i)}>

                    <CatalogProductImage slug={product.slug} src={img} alt="" className="w-full aspect-[4/3] object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  </motion.div>
              )}
              </div>
            </div>
          }

          {/* FAQ — GIK style */}
          {product.faq && product.faq.length > 0 &&
          <div className="mt-20 max-w-3xl mx-auto">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground text-center mb-8">
                Perguntas Frequentes
              </h2>
              <div className="space-y-3">
                {product.faq.map((item, i) =>
              <div key={i} className="glass-card rounded-xl overflow-hidden">
                    <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left">

                      <span className="font-semibold text-foreground text-sm pr-4">{item.question}</span>
                      <ChevronDown
                    size={18}
                    className={`text-muted-foreground transition-transform flex-shrink-0 ${openFaq === i ? "rotate-180" : ""}`} />

                    </button>
                    <AnimatePresence>
                      {openFaq === i &&
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden">

                          <p className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed">{item.answer}</p>
                        </motion.div>
                  }
                    </AnimatePresence>
                  </div>
              )}
              </div>
            </div>
          }

          {/* CTA — Free consultation */}
          <div className="mt-20 glass-card rounded-2xl p-8 md:p-12 text-center bg-secondary text-secondary-foreground">
            <h2 className="font-display text-2xl md:text-3xl font-bold">Inicie sua Consultoria Acústica Gratuita</h2>
            <p className="mt-3 text-secondary-foreground/70 max-w-xl mx-auto text-sm">
              Seu espaço merece mais do que apenas mobília e equipamentos — merece acústica que torna cada momento mais claro. Nossa equipe está aqui para ajudar.
            </p>
            <div className="flex flex-wrap gap-3 justify-center mt-6">
              <Link
                to="/orcamento"
                className="px-8 py-3.5 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors inline-flex items-center gap-2">

                Solicitar Consultoria Gratuita <ArrowRight size={16} />
              </Link>
              <Link
                to="/calculadora"
                className="px-6 py-3.5 border-2 border-secondary-foreground/30 text-secondary-foreground rounded-lg text-sm font-semibold hover:bg-secondary-foreground/10 transition-colors">

                Calculadora Acústica
              </Link>
            </div>
          </div>

          {/* Divider */}
          <div className="section-divider mt-20 mb-16" />

          {/* Related */}
          {related.length > 0 &&
          <div>
              <h2 className="font-display text-2xl font-bold mb-8">Produtos Relacionados</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((p) =>
              <ProductCard key={p.slug} product={p} />
              )}
              </div>
            </div>
          }
        </div>
      </section>
    </Layout>);

}
