"use client";
import { Button } from "@/lib/components/ui/button";
import { Minus, Plus } from "lucide-react";

export function Quantity({
  label,
  value,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <div className="shop-step" role="group" aria-label={label}>
      <Button
        variant="plain"
        size="none"
        type="button"
        aria-label="하나 빼기"
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Minus size={18} />
      </Button>
      <output>{value}</output>
      <Button
        variant="plain"
        size="none"
        type="button"
        aria-label="하나 더하기"
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus size={18} />
      </Button>
    </div>
  );
}
