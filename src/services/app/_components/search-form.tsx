"use client";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/lib/components/ui/button";
import { storefrontText as text } from "@/lib/ui-text";

/** 상품 검색창. 머리글의 "검색"을 누르면 그 아래로 열린다. */
export function SearchForm({
  autoFocus,
  onDone,
}: {
  autoFocus?: boolean;
  onDone?: () => void;
}) {
  const router = useRouter();
  return (
    <form
      role="search"
      className="shop-search"
      onSubmit={(event) => {
        event.preventDefault();
        const value = String(
          new FormData(event.currentTarget).get("search") ?? "",
        ).trim();
        onDone?.();
        router.push(
          value ? "/products?search=" + encodeURIComponent(value) : "/products",
        );
      }}
    >
      <input
        name="search"
        maxLength={120}
        ref={(input) => {
          if (autoFocus) input?.focus();
        }}
        aria-label={text.searchProducts}
        placeholder="부위나 요리 이름으로 찾기"
      />
      <Button
        variant="plain"
        size="none"
        type="submit"
        aria-label={text.searchProducts + "하기"}
      >
        <Search size={22} />
      </Button>
    </form>
  );
}
