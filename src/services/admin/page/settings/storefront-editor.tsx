"use client";
import { useState } from "react";
import { useStorefront } from "@/services/admin/state/storefront";
import { useAdminCatalog } from "@/services/admin/state/catalog";
import { useMedia } from "@/services/admin/state/media";
import { resizeImageVariants, uploadPresignedImage } from "@/lib/image";
import type { ImageAsset } from "@/lib/image";
import {
  collectionLayouts,
  type CollectionLayout,
  type StorefrontInput,
} from "@/lib/storefront";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Textarea } from "@/lib/components/ui/textarea";
import { TextField } from "@/lib/components/ui/text-field";
import { Checkbox } from "@/lib/components/ui/checkbox";
import { Alert } from "@/lib/components/ui/alert";
import { Pager } from "@/lib/components/ui/pager";
import {
  AdminPage,
  AdminSection,
  PhotoPicker,
} from "@/services/admin/_components";

const layoutLabel: Record<CollectionLayout, string> = {
  board: "100g 가격표",
  today: "큰 상품 하나와 네 상품",
  photo: "큰 사진과 상품 셋",
  row: "다섯 칸 한 줄",
  thickness: "두께별 굽는 시간",
  grid: "상품만",
};

export function StorefrontEditor() {
  const state = useStorefront((s) => ({
    data: s.data.load(),
    actions: s.actions,
  }));
  if (state.data.isError)
    return (
      <Alert tone="destructive">
        홈 콘텐츠를 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!state.data.data) return <p role="status">홈 콘텐츠를 불러오는 중…</p>;
  return (
    <Editor key={JSON.stringify(state.data.data)} initial={state.data.data} />
  );
}
function Editor({ initial }: { initial: StorefrontInput }) {
  const [draft, setDraft] = useState(initial);
  const settings = useStorefront((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const media = useMedia((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const catalog = useAdminCatalog((s) => ({
    list: s.list.load({
      filter: s.filter,
      pageable: { page: s.page, limit: 20 },
    }),
    filter: s.filter,
    actions: s.actions,
  }));
  const [section, setSection] = useState(0);
  async function upload(
    file: File | undefined,
    apply: (old: StorefrontInput, image: ImageAsset) => StorefrontInput,
  ) {
    if (!file) return;
    try {
      const { full } = await resizeImageVariants(file);
      const ticket = await media.actions.prepare(full.blob.type);
      await uploadPresignedImage(ticket, full.blob);
      const image = await media.actions.complete(
        ticket.id,
        full.width,
        full.height,
      );
      setDraft((old) => apply(old, image));
    } catch (error) {
      media.actions.fail(
        error instanceof Error ? error.message : "사진 업로드 실패",
      );
    }
  }
  function updateCollection(
    index: number,
    value: Partial<StorefrontInput["collections"][number]>,
  ) {
    setDraft((old) => ({
      ...old,
      collections: old.collections.map((item, i) =>
        i === index ? { ...item, ...value } : item,
      ),
    }));
  }
  function move(index: number, offset: number) {
    setDraft((old) => {
      const items = [...old.collections];
      const target = index + offset;
      if (target < 0 || target >= items.length) return old;
      [items[index], items[target]] = [items[target], items[index]];
      return { ...old, collections: items };
    });
  }
  return (
    <AdminPage width="4xl">
      <AdminSection title="홈 구역">
        <p className="text-body text-soft-foreground">
          위에서부터 순서대로 나옵니다. 100g 가격표 바로 다음에 &ldquo;큰 상품
          하나와 네 상품&rdquo;을 두면 첫 화면에 나란히 놓입니다.
        </p>
        <fieldset disabled={settings.busy || media.busy} className="space-y-6">
          <Button
            variant="outline"
            disabled={draft.collections.length >= 8}
            onClick={() => {
              setSection(draft.collections.length);
              setDraft({
                ...draft,
                collections: [
                  ...draft.collections,
                  { title: "", productIds: [] },
                ],
              });
            }}
          >
            구역 추가
          </Button>
          {draft.collections.map((collection, index) => (
            <section
              key={index}
              className="space-y-3 rounded-card border border-border p-4"
            >
              <TextField label={`진열 ${index + 1} 제목`} required>
                <Input
                  value={collection.title}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      collections: draft.collections.map((item, i) =>
                        i === index
                          ? { ...item, title: event.target.value }
                          : item,
                      ),
                    })
                  }
                />
              </TextField>
              <div
                role="group"
                aria-label={`진열 ${index + 1} 모양`}
                className="flex flex-wrap gap-2"
              >
                {collectionLayouts.map((layout) => (
                  <Button
                    key={layout}
                    variant={
                      (collection.layout ?? "grid") === layout
                        ? "default"
                        : "outline"
                    }
                    aria-pressed={(collection.layout ?? "grid") === layout}
                    onClick={() => updateCollection(index, { layout })}
                  >
                    {layoutLabel[layout]}
                  </Button>
                ))}
              </div>
              {(collection.layout === "photo" ||
                collection.layout === "today") &&
                (["image", "mobileImage"] as const).map((slot) => (
                  <div key={slot} className="space-y-2">
                    <PhotoPicker
                      label={slot === "image" ? "큰 사진" : "휴대폰 사진"}
                      helperText={
                        slot === "image"
                          ? undefined
                          : "비우면 큰 사진을 잘라서 보여 줍니다."
                      }
                      busy={media.busy}
                      onFile={(file) =>
                        void upload(file, (old, image) => ({
                          ...old,
                          collections: old.collections.map((item, i) =>
                            i === index ? { ...item, [slot]: image } : item,
                          ),
                        }))
                      }
                    />
                    {collection[slot] && (
                      <img
                        src={collection[slot].url}
                        width={collection[slot].width}
                        height={collection[slot].height}
                        alt=""
                        className="max-h-48 w-full object-contain"
                      />
                    )}
                  </div>
                ))}
              {collection.layout === "photo" && (
                <>
                  <TextField
                    label="사진 아래 글"
                    helperText="첫 줄은 굵게 나옵니다."
                  >
                    <Textarea
                      rows={2}
                      maxLength={160}
                      value={collection.text ?? ""}
                      onChange={(event) =>
                        updateCollection(index, {
                          text: event.target.value || undefined,
                        })
                      }
                    />
                  </TextField>
                  <TextField
                    label="사진을 누르면 가는 곳"
                    helperText="쇼핑몰 안의 주소를 적습니다. 예: /products"
                  >
                    <Input
                      value={collection.href ?? ""}
                      onChange={(event) =>
                        updateCollection(index, {
                          href: event.target.value || undefined,
                        })
                      }
                    />
                  </TextField>
                </>
              )}
              <p>{collection.productIds.length}개 선택 · 선택한 순서로 노출</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  aria-pressed={section === index}
                  onClick={() => setSection(index)}
                >
                  상품 선택
                </Button>
                <Button
                  disabled={index === 0}
                  onClick={() => {
                    move(index, -1);
                    setSection(index - 1);
                  }}
                >
                  위로
                </Button>
                <Button
                  disabled={index === draft.collections.length - 1}
                  onClick={() => {
                    move(index, 1);
                    setSection(index + 1);
                  }}
                >
                  아래로
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setDraft({
                      ...draft,
                      collections: draft.collections.filter(
                        (_, i) => i !== index,
                      ),
                    });
                    setSection(0);
                  }}
                >
                  삭제
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      collections: draft.collections.map((item, i) =>
                        i === index ? { ...item, productIds: [] } : item,
                      ),
                    })
                  }
                >
                  선택 초기화
                </Button>
              </div>
            </section>
          ))}
          {draft.collections[section] && (
            <section className="space-y-3">
              <h3 className="text-title-md">진열 {section + 1} 상품 선택</h3>
              <Input
                aria-label="진열 상품 검색"
                value={catalog.filter.search}
                placeholder="상품명 검색"
                onChange={(event) =>
                  catalog.actions.setFilter({ search: event.target.value })
                }
              />
              {catalog.list.isError && (
                <Alert tone="destructive">상품을 불러오지 못했습니다.</Alert>
              )}
              {catalog.list.data.items.map((product) => (
                <label
                  key={product.id}
                  className="flex items-center gap-3 py-2"
                >
                  <Checkbox
                    checked={draft.collections[section].productIds.includes(
                      product.id,
                    )}
                    onCheckedChange={(checked) =>
                      setDraft({
                        ...draft,
                        collections: draft.collections.map((item, i) =>
                          i === section
                            ? {
                                ...item,
                                productIds: checked
                                  ? [
                                      ...new Set([
                                        ...item.productIds,
                                        product.id,
                                      ]),
                                    ]
                                  : item.productIds.filter(
                                      (id) => id !== product.id,
                                    ),
                              }
                            : item,
                        ),
                      })
                    }
                  />
                  {product.name}
                  <span className="text-caption text-muted-foreground">
                    {product.statusLabel}
                  </span>
                </label>
              ))}
              <Pager
                page={catalog.list.data.page}
                totalPages={catalog.list.data.totalPages}
                onChange={(page) => catalog.actions.setPage(page)}
              />
            </section>
          )}
          <Button onClick={() => void settings.actions.save(draft)}>
            홈 콘텐츠 저장
          </Button>
        </fieldset>
        {settings.busy || media.busy ? <p role="status">저장 중…</p> : null}
        {settings.error || media.error ? (
          <Alert tone="destructive">{settings.error || media.error}</Alert>
        ) : null}
      </AdminSection>
    </AdminPage>
  );
}
