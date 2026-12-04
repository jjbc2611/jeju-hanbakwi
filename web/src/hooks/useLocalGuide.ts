"use client";

// 제주 술 · 특산품 도감의 화면들이 함께 쓰는 불러오기. month 가 null 이면 서버가 이번 달로 봅니다.
import { useCallback } from "react";
import { getLocalGuide } from "@/lib/api";
import { useAsync } from "./useAsync";

export function useLocalGuide(month: number | null = null) {
  const load = useCallback(() => getLocalGuide(month), [month]);
  return useAsync(load);
}
