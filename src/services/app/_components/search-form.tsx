"use client";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/lib/components/ui/button";
import { storefrontText as text } from "@/lib/ui-text";

/** 상품 검색창. 데스크톱은 머리에, 휴대폰은 상품 목록에 놓는다. */
export function SearchForm({
  search = "",
  hrefFor = (value) =>
    value ? "/products?search=" + encodeURIComponent(value) : "/products",
}: {
  search?: string;
  hrefFor?: (search: string) => string;
}) {
  const router = useRouter();
  return (
    <form
      key={search}
      role="search"
      className="shop-search"
      onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get("search");
        router.push(hrefFor(String(value ?? "").trim()));
      }}
    >
      <input
        name="search"
        defaultValue={search}
        maxLength={120}
        aria-label={text.searchProducts}
        placeholder="어떤 고기를 찾으세요?"
      />
      <Button
        variant="plain"
        size="none"
        type="submit"
        aria-label={text.search}
      >
        <Search size={22} />
      </Button>
    </form>
  );
}
