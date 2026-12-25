"use client";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ProductView } from "@/lib/commerce";
import {
  filterChoices,
  filterKeys,
  filterNames,
  sorts,
} from "@/lib/product-filter";
import { Button } from "@/lib/components/ui/button";
import {
  BottomSheet,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "@/lib/components/ui/bottom-sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/lib/components/ui/dropdown-menu";

/** 한 조건만 바꾼 목록 주소. 쪽 번호는 처음으로 돌린다. */
export function hrefWith(params: URLSearchParams, key: string, value: string) {
  const next = new URLSearchParams(params);
  if (value) next.set(key, value);
  else next.delete(key);
  next.delete("page");
  next.delete("view");
  return next.size ? "/products?" + next.toString() : "/products";
}

export function Filters({
  params,
  products,
  count,
}: {
  params: URLSearchParams;
  products: ProductView[];
  count: number;
}) {
  const router = useRouter();
  const choices = filterChoices(products);
  const keys = filterKeys.filter((key) => choices[key].length > 1);
  const active = keys.filter((key) => params.get(key));
  const change = (key: string, value: string) =>
    router.replace(hrefWith(params, key, value), { scroll: false });
  const clear = () => {
    const next = new URLSearchParams(params);
    for (const key of filterKeys) next.delete(key);
    router.replace(next.size ? "/products?" + next : "/products", {
      scroll: false,
    });
  };
  return (
    <div className="shop-tune">
      <p>{count}개</p>
      <div className="shop-tune-wide">
        {keys.map((key) => (
          <Choice
            key={key}
            label={filterNames[key]}
            value={params.get(key) ?? ""}
            options={[
              ["", "전체"],
              ...choices[key].map((v) => [v, v] as const),
            ]}
            onChange={(value) => change(key, value)}
          />
        ))}
        {active.length > 0 && (
          <Button variant="plain" size="none" type="button" onClick={clear}>
            모두 풀기
          </Button>
        )}
      </div>
      {keys.length > 0 && (
        <BottomSheet>
          <BottomSheetTrigger asChild>
            <Button
              variant="plain"
              size="none"
              type="button"
              className="shop-tune-narrow"
            >
              <SlidersHorizontal size={16} />
              거르기{active.length > 0 && ` ${active.length}`}
            </Button>
          </BottomSheetTrigger>
          <BottomSheetContent>
            <BottomSheetHeader>
              <BottomSheetTitle>거르기</BottomSheetTitle>
            </BottomSheetHeader>
            <div className="shop-sheet">
              {keys.map((key) => (
                <fieldset key={key} className="shop-choices">
                  <legend>{filterNames[key]}</legend>
                  {choices[key].map((value) => {
                    const on = params.get(key) === value;
                    return (
                      <Button
                        key={value}
                        variant="plain"
                        size="none"
                        type="button"
                        className="shop-choice"
                        aria-pressed={on}
                        onClick={() => change(key, on ? "" : value)}
                      >
                        {value}
                      </Button>
                    );
                  })}
                </fieldset>
              ))}
            </div>
            <BottomSheetFooter>
              <BottomSheetClose asChild>
                <Button className="shop-sheet-done">{count}개 보기</Button>
              </BottomSheetClose>
            </BottomSheetFooter>
          </BottomSheetContent>
        </BottomSheet>
      )}
      <Choice
        label={sorts[""]}
        value={params.get("sort") ?? ""}
        options={Object.entries(sorts)}
        onChange={(value) => change("sort", value)}
        end
      />
    </div>
  );
}

function Choice({
  label,
  value,
  options,
  onChange,
  end = false,
}: {
  label: string;
  value: string;
  options: (readonly [value: string, name: string])[];
  onChange: (value: string) => void;
  end?: boolean;
}) {
  const chosen = value && options.find(([key]) => key === value)?.[1];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="plain"
          size="none"
          type="button"
          className="shop-tune-button"
          data-on={chosen ? "" : undefined}
          data-end={end || undefined}
        >
          {chosen || label}
          <ChevronDown size={16} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={end ? "end" : "start"}>
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map(([key, name]) => (
            <DropdownMenuRadioItem key={key} value={key}>
              {name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
