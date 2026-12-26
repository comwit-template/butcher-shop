import type { ImageAsset } from "@/lib/image";

/** 장면 사진. 휴대폰용 사진이 있으면 좁은 화면에서 바꿔 끼운다. */
export function Scene({
  image,
  mobile,
  alt = "",
  eager = false,
}: {
  image: ImageAsset;
  mobile?: ImageAsset;
  alt?: string;
  eager?: boolean;
}) {
  return (
    <picture>
      {mobile && <source media="(max-width: 768px)" srcSet={mobile.url} />}
      <img
        src={image.url}
        width={image.width}
        height={image.height}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
      />
    </picture>
  );
}
