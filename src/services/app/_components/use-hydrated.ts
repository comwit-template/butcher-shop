"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * 첫 화면을 서버와 맞춘 다음 true 가 된다. 머리의 장바구니가 먼저 값을 읽어 두면
 * 본문의 첫 화면이 서버가 그린 "불러오는 중"과 달라져 화면이 겹치므로, 그때까지 기다린다.
 */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
