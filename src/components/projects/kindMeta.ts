import { Brain, Cloud, Gamepad2, type LucideIcon } from "lucide-react";
import type { Project } from "@/types";

/** Label and icon for each project kind. Exhaustive, so a new kind fails type-checking until it's added here. */
export const KIND_META: Record<Project["kind"], { label: string; icon: LucideIcon }> = {
  cloud: { label: "Cloud · Serverless", icon: Cloud },
  game: { label: "Game · AI", icon: Gamepad2 },
  ai: { label: "AI · Computer vision", icon: Brain },
};
