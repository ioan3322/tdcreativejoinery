type Props = { src: string; alt: string; sizes: string; priority?: boolean; className?: string };

function imageSource(src: string) {
  try {
    const url = new URL(src);
    if (url.protocol !== "https:" || url.hostname !== "images.unsplash.com") return { src };

    const widths = [400, 640, 960, 1280, 1720];
    const variants = widths.map((width) => {
      url.searchParams.set("w", String(width));
      url.searchParams.set("q", "78");
      return `${url.href} ${width}w`;
    });
    url.searchParams.set("w", "1280");
    return { src: url.href, srcSet: variants.join(", ") };
  } catch {
    return { src };
  }
}

export default function EditorialImage({ src, alt, sizes, priority, className }: Props) {
  return (
    <img {...imageSource(src)} alt={alt} sizes={sizes} className={className}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" />
  );
}
