"use client";
import { useRef } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";

/** 단추로 사진을 고른다. 브라우저의 기본 파일 칸은 보이지 않는다. */
export function PhotoPicker({
  label,
  helperText,
  disabled,
  busy,
  onFile,
}: {
  label: string;
  helperText?: string;
  disabled?: boolean;
  busy?: boolean;
  onFile(file: File): void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-2">
      <p className="text-label">{label}</p>
      <Button
        type="button"
        variant="outline"
        disabled={disabled || busy}
        aria-label={`${label}, 사진 고르기`}
        onClick={() => picker.current?.click()}
      >
        <ImagePlus aria-hidden="true" />
        {busy ? "올리는 중…" : "사진 고르기"}
      </Button>
      <Input
        ref={picker}
        bare
        hidden
        type="file"
        accept="image/png,image/jpeg,image/webp"
        aria-label={label}
        disabled={disabled || busy}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) onFile(file);
        }}
      />
      {helperText && (
        <p className="text-caption text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}
