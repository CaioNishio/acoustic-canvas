import { useEffect, useId, useRef, useState } from "react";
import masks from "@/data/catalogCoverCutouts.json";

type Cutout = { assetName: string; viewBox: string; paths: string[] };
const cutouts: Record<string, Cutout> = masks;

type Props = { slug?: string | null; src?: string | null; alt: string; className?: string; loading?: "lazy" | "eager" };
export function hasCatalogCutout(slug: string | null | undefined, src: string | null | undefined) {
  if (!slug || !src || !cutouts[slug]) return false;
  const filename = src.split(/[?#]/)[0].split("/").pop();
  // A changed source must be re-reviewed; never apply an old mask to a new image.
  return filename === cutouts[slug].assetName || (
    import.meta.env.DEV && src.includes("/src/assets/produtos/" + slug + "/") &&
    /^00-capa-branca-organizada\.(png|jpe?g|webp)$/i.test(filename || "")
  );
}

export default function CatalogProductImage({ slug, src, alt, className, loading = "eager" }: Props) {
  const generatedId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = "catalog-cover-" + generatedId;
  const svg = useRef<SVGSVGElement>(null);
  const [ready, setReady] = useState(loading !== "lazy");
  const mask = hasCatalogCutout(slug, src) ? cutouts[slug!] : null;

  useEffect(() => {
    if (!mask || ready) return;
    if (loading === "eager" || typeof IntersectionObserver === "undefined") {
      setReady(true);
      return;
    }
    const node = svg.current;
    if (!node) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setReady(true); observer.disconnect(); }
    }, { rootMargin: "360px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [mask, ready, loading]);

  if (!mask) return <img src={src || undefined} alt={alt} className={className} loading={loading} />;
  const [, , w, h] = mask.viewBox.split(" ");
  return <svg ref={svg} data-sonar-cutout={slug} viewBox={mask.viewBox}
    className={className} role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
    <defs><clipPath id={id} clipPathUnits="userSpaceOnUse">
      {mask.paths.map((d, index) => <path key={index} d={d} clipRule="evenodd" />)}
    </clipPath></defs>
    <image href={ready ? src || undefined : undefined} width={w} height={h} clipPath={`url(#${id})`} />
  </svg>;
}
