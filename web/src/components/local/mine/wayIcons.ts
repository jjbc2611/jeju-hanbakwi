// 나의 제주술 네 갈래의 그림 — 홈 목차(MineStage)와 머리 메뉴의 세부메뉴(DogamHeader)가 함께 씁니다.
import { Palette, ScrollText, Sparkles, UtensilsCrossed, type LucideIcon } from "lucide-react";
import type { WayKey } from "@/lib/mine";

// 색(팔레트) · 취향(반짝임) · 음식(수저) · 전통주(옛 문서)
export const WAY_ICONS: Record<WayKey, LucideIcon> = { color: Palette, taste: Sparkles, food: UtensilsCrossed, heritage: ScrollText };
