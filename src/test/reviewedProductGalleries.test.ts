import { describe, expect, it } from "vitest";
import { products } from "@/data/products";
import { reviewedProductGalleries, reviewedGalleryFor } from "@/data/reviewedProductGalleries";

describe("galerias específicas", () => {
  it("revisa explicitamente todos os produtos e serviços do catálogo", () => {
    expect(Object.keys(reviewedProductGalleries).sort()).toEqual(products.map(p => p.slug).sort());
  });
  it("ordena até 3 imagens de produto e 3 de aplicação sem duplicatas nem preenchimento genérico", () => {
    for (const p of products) {
      const { product, application } = reviewedGalleryFor(p.slug);
      expect(product.length).toBeLessThanOrEqual(3);
      expect(application.length).toBeLessThanOrEqual(3);
      const expected = [...product, ...application];
      expect(new Set(expected).size).toBe(expected.length);
      expect(p.gallery).toEqual(expected);
    }
  });
  it("mantém a galeria do Bass Trap triangular restrita aos arquivos do próprio modelo", () => {
    const { product, application } = reviewedGalleryFor("bass-trap-corner-3s-snr6430");
    expect(product).toHaveLength(2);
    expect(application).toHaveLength(1);
    expect(application[0]).toContain("IMG_1197");
  });
  it("mantém o QRD N=7 unidimensional separado do modelo quadriculado de 36 nichos", () => {
    const { product, application } = reviewedGalleryFor("difusor-qrd");
    expect(product).toHaveLength(1);
    expect(product[0]).toContain("61svKZQQjsL");
    expect(application).toHaveLength(0);
  });
  it("não substitui o vazio de produto sem imagem por foto de outro modelo", () => {
    expect(reviewedGalleryFor("drywall")).toEqual({ product: [], application: [] });
  });
});
