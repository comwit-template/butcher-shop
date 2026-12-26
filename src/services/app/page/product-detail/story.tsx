"use client";
import type { ReactNode } from "react";
import { formatMoney, type ProductView } from "@/lib/commerce";
import { optionRows, thicknessOf, type readProduct } from "@/lib/product-text";
import { cookingScenes, photo } from "@/lib/sample-shop/photos";
import type { StorefrontView } from "@/lib/storefront";
import { deliveryGuide, shopInfo, storageGuide } from "@/lib/shop-info";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/lib/components/ui/accordion";
import { Scene } from "@/services/app/_components/scene";
import { CookingGuide } from "./cooking";
import { CutMap, type Animal } from "./cut-map";

type Info = ReturnType<typeof readProduct>;

const animalOf = (info: Info): Animal | null => {
  const origin = info.fact("원산지");
  if (/한우|육우|소고기|소갈비/.test(origin)) return "beef";
  return /돼지|한돈/.test(origin) ? "pork" : null;
};

/** 요약, 부위 자리, 써는 모습, 굽는 법, 익은 모습. 상품 설명에 적은 것만 나온다. */
export function ProductStory({
  product,
  info,
}: {
  product: ProductView;
  info: Info;
}) {
  const animal = animalOf(info);
  const cuts = info.fact("부위").split(/,\s*/).filter(Boolean);
  const scenes = info.cooking.some((guide) =>
    guide.steps.some((step) => step.label === "앞면"),
  )
    ? cookingScenes(cuts.length ? animal : null)
    : null;
  const thickness = optionRows(product.skus).find((row) => row.name === "두께");
  const summary = [
    ["부위", cuts.join(", ")],
    ["두께", thickness?.values.join(", ")],
    ["보관", info.fact("보관")],
    ["어울리는 조리", info.fact("쓰임")],
  ].filter((entry): entry is [string, string] => !!entry[1]);
  return (
    <>
      {summary.length > 1 && (
        <dl className="shop-section shop-summary-row">
          {summary.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {info.story && (
        <section className="shop-section shop-story" data-plain>
          <div>{animal && <CutMap animal={animal} cuts={cuts} />}</div>
          <div>
            <h2>어디 부위인가요</h2>
            <p>{info.story}</p>
          </div>
        </section>
      )}
      {info.slicing && (
        <section
          className="shop-section shop-story"
          data-flip
          data-plain={!scenes || undefined}
        >
          {scenes && <Scene image={scenes.slicing} />}
          <div>
            <h2>이렇게 썰어요</h2>
            <p>{info.slicing}</p>
          </div>
        </section>
      )}
      {info.cooking.length > 0 && (
        <section
          id="cooking"
          className="shop-section shop-story shop-story-cooking"
          data-plain={!scenes || undefined}
        >
          {scenes && <Scene image={scenes.grill} />}
          <div>
            <h2>
              {info.cooking.length > 1
                ? "두께별 굽는 법"
                : scenes
                  ? "굽는 법"
                  : "조리하는 법"}
            </h2>
            <CookingGuide
              guides={info.cooking}
              first={thicknessOf(product.skus[0])}
            />
          </div>
        </section>
      )}
      {scenes && (
        <section className="shop-section shop-story shop-story-done" data-flip>
          <Scene image={scenes.done} />
          <div>
            <h2>다 구우면</h2>
            <p>
              {animal === "beef"
                ? "겉은 짙은 갈색, 가운데는 분홍빛이에요. 접시에서 쉬게 한 뒤 결 반대 방향으로 썰면 육즙이 덜 빠집니다."
                : "단면에 붉은 기가 없고 눌렀을 때 맑은 육즙이 나오면 다 익은 거예요. 돼지고기는 속까지 익혀 드세요."}
            </p>
          </div>
        </section>
      )}
    </>
  );
}

function Lines({ children }: { children: ReactNode }) {
  return <div className="shop-lines">{children}</div>;
}

/** 보관과 해동, 필수 정보, 배송과 교환, 문의. */
export function ProductNotes({
  product,
  info,
  shipping,
}: {
  product: ProductView;
  info: Info;
  shipping: StorefrontView["shipping"] | undefined;
}) {
  const storage = storageGuide[info.fact("보관")];
  const contact = [shopInfo.phone, shopInfo.email].filter(Boolean).join(" · ");
  const rows: [string, string][] = [
    ["상품 이름", product.name],
    ...info.table.map(({ name, value }): [string, string] => [name, value]),
    ...optionRows(product.skus).map(({ name, values }): [string, string] => [
      name,
      values.join(", "),
    ]),
  ];
  if (contact) rows.push(["소비자 상담", contact]);
  return (
    <>
      {storage && (
        <section
          className="shop-section shop-story"
          data-plain={!info.fact("부위") || undefined}
        >
          {info.fact("부위") && <Scene image={photo("pack-vacuum")} />}
          <div>
            <h2>보관과 해동</h2>
            <Lines>
              {storage.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </Lines>
          </div>
        </section>
      )}
      <section className="shop-section">
        <Accordion type="multiple" className="shop-notes">
          <AccordionItem value="facts">
            <AccordionTrigger>상품 필수 정보</AccordionTrigger>
            <AccordionContent>
              <dl className="shop-facts">
                {rows.map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="delivery">
            <AccordionTrigger>배송과 교환</AccordionTrigger>
            <AccordionContent>
              <Lines>
                {shipping && (
                  <p>
                    배송비는 {formatMoney(shipping.fee)}입니다.{" "}
                    {formatMoney(shipping.freeFrom)} 이상 주문 시 무료입니다.
                  </p>
                )}
                {deliveryGuide.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </Lines>
            </AccordionContent>
          </AccordionItem>
          {contact && (
            <AccordionItem value="ask">
              <AccordionTrigger>문의</AccordionTrigger>
              <AccordionContent>
                <Lines>
                  <p>두께·손질 문의 · {contact}</p>
                  <p>{shopInfo.hours}</p>
                </Lines>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </section>
    </>
  );
}
