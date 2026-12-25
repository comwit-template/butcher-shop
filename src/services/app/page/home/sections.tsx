"use client";
import Link from "next/link";
import type { StorefrontView } from "@/lib/storefront";
import { packing } from "@/lib/shop-info";
import { photo } from "@/lib/sample-shop/photos";
import { readProduct } from "@/lib/product-text";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/lib/components/ui/accordion";
import { PriceBoard } from "@/services/app/_components/price-board";
import { ProductCard } from "@/services/app/_components/product-card";
import { Scene } from "@/services/app/_components/scene";
import { FirstScreen } from "./first-screen";

type Section = StorefrontView["collections"][number];

function Heading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="shop-section-head">
      <h2>{title}</h2>
      {href && <Link href={href}>모두 보기</Link>}
    </div>
  );
}

/** 관리자가 정한 순서대로 홈 구역을 그린다. 가격표 바로 뒤의 "오늘 써는 고기"는 한 화면으로 묶는다. */
export function HomeSections({ sections }: { sections: Section[] }) {
  let photos = 0;
  return sections.map((section, index) => {
    const key = section.title + index;
    const next = sections[index + 1];
    const previous = sections[index - 1];
    if (section.layout === "board")
      return next?.layout === "today" ? (
        <FirstScreen key={key} board={section} today={next} />
      ) : (
        <div key={key} className="shop-section">
          <PriceBoard title={section.title} products={section.products} />
        </div>
      );
    if (section.layout === "today")
      return previous?.layout === "board" ? null : (
        <FirstScreen key={key} today={section} />
      );
    if (section.layout === "thickness")
      return <Thickness key={key} section={section} />;
    if (section.layout === "photo" && section.image)
      return (
        <PhotoSection key={key} section={section} band={photos++ % 2 === 1} />
      );
    return (
      <section
        key={key}
        className="shop-section"
        data-tight={index > 0 || undefined}
      >
        <Heading title={section.title} />
        <ul
          className={
            section.layout === "row" ? "shop-row" : "shop-product-grid"
          }
          data-few={section.products.length <= 3 || undefined}
        >
          {section.products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} time={section.layout === "row"} />
            </li>
          ))}
        </ul>
      </section>
    );
  });
}

/** 큰 사진 한 장과 상품. 두 번째부터는 옅은 바탕에 사진을 오른쪽에 두고 상품을 줄로 놓는다. */
function PhotoSection({ section, band }: { section: Section; band: boolean }) {
  const [lead, ...rest] = (section.text ?? "").split("\n");
  const scene = section.image && (
    <Scene image={section.image} mobile={section.mobileImage} />
  );
  const words = section.text && (
    <p>
      <strong>{lead}</strong>
      {rest.join(" ")}
    </p>
  );
  return (
    <section className="shop-feature" data-band={band || undefined}>
      <div>
        <Heading title={section.title} href={section.href} />
        <div className="shop-feature-photo">
          {section.href ? (
            <Link href={section.href}>
              {scene}
              {words}
            </Link>
          ) : (
            <>
              {scene}
              {words}
            </>
          )}
        </div>
        <ul>
          {section.products.slice(0, 3).map((product) => (
            <li key={product.id}>
              <ProductCard product={product} line={band} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const thicknesses = [
  { value: "1cm", scene: "t-10", text: "불판에서 바로 먹는 구이" },
  { value: "2cm", scene: "t-20", text: "팬 하나로 굽는 스테이크" },
  { value: "3cm", scene: "t-30", text: "가운데를 붉게 남길 때" },
];
/** 두께마다 다른 굽는 시간. 이 진열에 담긴 상품의 굽는 법에서 읽어 상품과 늘 같다. */
function Thickness({ section }: { section: Section }) {
  const guides = section.products.flatMap(
    (product) => readProduct(product).cooking,
  );
  const shown = thicknesses.flatMap((item) => {
    const guide = guides.find((entry) => entry.thickness === item.value);
    return guide ? [{ ...item, steps: guide.steps }] : [];
  });
  if (!shown.length) return null;
  return (
    <section className="shop-section">
      <Heading title={section.title} />
      <ul className="shop-thickness">
        {shown.map((item) => (
          <li key={item.value}>
            <Link href={`/products?thickness=${item.value}`}>
              <Scene
                image={photo(item.scene)}
                alt={`${item.value}로 썬 고기의 단면`}
              />
              <h3>
                {item.value}
                <small>{item.text}</small>
              </h3>
              <dl>
                {item.steps.map((step) => (
                  <div key={step.label}>
                    <dt>{step.label}</dt>
                    <dd>{step.value}</dd>
                  </div>
                ))}
              </dl>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Guides({
  guides,
}: {
  guides: NonNullable<StorefrontView["guides"]>;
}) {
  return (
    <section className="shop-section">
      <Heading title="굽는 법" />
      <ul className="shop-guides">
        {guides.slice(0, 3).map((guide) => (
          <li key={guide.title}>
            <Link href={guide.href}>
              <Scene image={guide.image} />
              <h3>{guide.title}</h3>
              <p>{guide.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Packing() {
  if (!packing.length) return null;
  return (
    <section className="shop-section">
      <Heading title="이렇게 보내요" />
      <ul className="shop-packing">
        {packing.map((step) => (
          <li key={step.title}>
            <Scene image={photo(step.photo)} />
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Questions({
  faqs,
}: {
  faqs: NonNullable<StorefrontView["faqs"]>;
}) {
  return (
    <section className="shop-section shop-questions">
      <Heading title="자주 묻는 것" />
      <Accordion type="single" collapsible>
        {faqs.map((faq) => (
          <AccordionItem key={faq.question} value={faq.question}>
            <AccordionTrigger>{faq.question}</AccordionTrigger>
            <AccordionContent>{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
