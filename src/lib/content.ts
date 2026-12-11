import type { Lang } from "./i18n";
import { de, type Copy } from "./content-de";
import { en } from "./content-en";

export type { Copy };
export const COPY: Record<Lang, Copy> = { de, en };
