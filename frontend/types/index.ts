import type React from "react";

export type WardrobeItemCategory =
  | "top"
  | "bottom"
  | "dress"
  | "outerwear"
  | "shoes"
  | "accessory";

export interface WardrobeItem {
  id: string;
  userId: string;
  name: string;
  category: WardrobeItemCategory;
  color?: string;
  imageUrl?: string;
  season?: "spring" | "summer" | "fall" | "winter";
  occasionTags?: string[];
  createdAt: string;
}

export type PropsWithChildren<T = unknown> = T & {
  children?: React.ReactNode;
};

