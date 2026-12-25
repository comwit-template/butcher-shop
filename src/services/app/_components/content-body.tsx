"use client";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import type { ContentBlockView } from "@/lib/content";
import { ProductCard } from "./product-card";
import { Scene } from "./scene";

/** 기획전과 굽는 법의 본문. 글 속 상품은 그 자리에서 골라 담는다. */
export function ContentBody({ blocks }: { blocks: ContentBlockView[] }) {
  return (
    <div className="shop-body">
      {blocks.map((block, index) => {
        if (block.type === "text")
          return (
            <MarkdownViewer
              key={index}
              value={block.markdown}
              className="shop-prose"
            />
          );
        if (block.type === "image")
          return (
            <figure
              key={index}
              data-tall={block.image.height >= block.image.width || undefined}
            >
              <Scene image={block.image} alt={block.alt} />
              {block.caption && <figcaption>{block.caption}</figcaption>}
            </figure>
          );
        return (
          <section key={index} className="shop-body-products">
            {block.title && <h2>{block.title}</h2>}
            <ul>
              {block.products.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} line choose />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export function ContentBodyBones() {
  return <div className="shop-body min-h-80" aria-busy="true" />;
}
