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
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import { ReviewCards } from "@/services/app/_components/review-cards";
import { ArticleCards } from "@/services/app/_components/story-cards";
import { PriceBoard } from "@/services/app/_components/price-board";
import { ProductCard } from "@/services/app/_components/product-card";
import { Scene } from "@/services/app/_components/scene";
import { FirstScreen } from "./first-screen";

type Section = StorefrontView["sections"][number];
type Products = Extract<Section, { type: "products" }>;
type Events = Extract<Section, { type: "events" }>;

function Heading({ title, href }: { title: string; href?: string }) {
  return (
    <div className="shop-section-head">
      <h2>{title}</h2>
      {href && <Link href={href}>모두 보기</Link>}
    </div>
  );
}

const isLayout = (section: Section | undefined, layout: Products["layout"]) =>
  section?.type === "products" && section.layout === layout ? section : null;

/** 관리자가 정한 순서대로 홈 구역을 그린다. 가격표 바로 뒤의 "오늘 써는 고기"는 한 화면으로 묶는다. */
export function HomeSections({ home }: { home: StorefrontView }) {
  const { sections } = home;
  return sections.map((section, index) => {
    const key = section.type + index;
    if (section.type === "banners")
      return <Banners key={key} banners={home.banners} />;
    if (section.type === "categories")
      return (
        <nav key={key} aria-label="상품 갈래" className="shop-section">
          <div className="shop-tabs">
            {home.categories.map((category) => (
              <Link
                key={category.id}
                href={"/products?category=" + category.id}
              >
                {category.name}
              </Link>
            ))}
          </div>
        </nav>
      );
    if (section.type === "events")
      return <EventSection key={key} section={section} />;
    if (section.type === "articles")
      return (
        <section key={key} className="shop-section">
          <Heading title={section.title || "굽는 법"} href="/magazine" />
          <ArticleCards articles={section.articles.slice(0, 3)} />
        </section>
      );
    if (section.type === "reviews")
      return section.reviews.length ? (
        <section key={key} className="shop-section">
          <Heading title={section.title || "먹어 본 이야기"} />
          <ReviewCards reviews={section.reviews} />
        </section>
      ) : null;
    return (
      <ProductSection
        key={key}
        section={section}
        next={isLayout(sections[index + 1], "today")}
        previous={isLayout(sections[index - 1], "board")}
      />
    );
  });
}

function ProductSection({
  section,
  next,
  previous,
}: {
  section: Products;
  next: Products | null;
  previous: Products | null;
}) {
  if (section.layout === "board")
    return next ? (
      <FirstScreen board={section} today={next} />
    ) : (
      <div className="shop-section">
        <PriceBoard title={section.title} products={section.products} />
      </div>
    );
  if (section.layout === "today")
    return previous ? null : <FirstScreen today={section} />;
  if (section.layout === "thickness") return <Thickness section={section} />;
  if (section.layout === "photo" && section.image)
    return <PhotoSection section={section} image={section.image} />;
  return (
    <section className="shop-section">
      <Heading title={section.title || "새로 들어온 고기"} />
      <ul
        className={section.layout === "row" ? "shop-row" : "shop-product-grid"}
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
}

function Banners({ banners }: { banners: StorefrontView["banners"] }) {
  return (
    <div className="shop-section shop-banners">
      {banners.map((banner, index) => (
        <Link key={banner.image.url + index} href={banner.href}>
          <Scene image={banner.image} alt={banner.alt} />
          {banner.title && <h2>{banner.title}</h2>}
        </Link>
      ))}
    </div>
  );
}

/** 진행 중인 기획전 하나를 크게. 사진 한 장과 묶인 상품을 한 줄에 놓는다. */
function EventSection({ section }: { section: Events }) {
  const [event] = section.events;
  return (
    <section className="shop-feature">
      <div>
        <Heading title={section.title || "기획전"} href="/events" />
        <Link href={"/events/" + event.slug} className="shop-feature-photo">
          <Scene image={event.image} mobile={event.mobileImage ?? undefined} />
          <p>
            <strong>{event.title}</strong>
            {event.summary}
            <small>{event.periodLabel}</small>
          </p>
        </Link>
        <ul>
          {section.products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} choose />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** 옅은 바탕에 큰 사진을 오른쪽에 두고 상품을 줄로 놓는다. */
function PhotoSection({
  section,
  image,
}: {
  section: Products;
  image: NonNullable<Products["image"]>;
}) {
  const [lead, ...rest] = section.text.split("\n");
  const picture = (
    <>
      <Scene image={image} mobile={section.mobileImage} />
      {section.text && (
        <p>
          <strong>{lead}</strong>
          {rest.join(" ")}
        </p>
      )}
    </>
  );
  return (
    <section className="shop-feature" data-band>
      <div>
        <Heading title={section.title} href={section.href || undefined} />
        <div className="shop-feature-photo">
          {section.href ? <Link href={section.href}>{picture}</Link> : picture}
        </div>
        <ul>
          {section.products.slice(0, 4).map((product) => (
            <li key={product.id}>
              <ProductCard product={product} line />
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
function Thickness({ section }: { section: Products }) {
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

/** 공지와 자주 묻는 것 세 줄씩. */
export function Help({
  notices,
  faqs,
}: {
  notices: StorefrontView["notices"];
  faqs: StorefrontView["faqs"];
}) {
  if (!notices.length && !faqs.length) return null;
  return (
    <section className="shop-section shop-help">
      {notices.length > 0 && (
        <div>
          <Heading title="공지" href="/notices" />
          <div className="shop-lines-list">
            {notices.map((notice) => (
              <Link
                key={notice.id}
                className="shop-row-link"
                href={"/notices/" + notice.id}
              >
                <span data-pinned={notice.pinned || undefined}>
                  {notice.title}
                </span>
                <small>{notice.dateLabel}</small>
              </Link>
            ))}
          </div>
        </div>
      )}
      {faqs.length > 0 && (
        <div>
          <Heading title="자주 묻는 것" href="/faq" />
          <Accordion type="single" collapsible>
            {faqs.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>
                  <MarkdownViewer value={faq.answer} className="shop-prose" />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}
    </section>
  );
}
