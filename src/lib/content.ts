import type { Lang } from "./i18n";
import { de, type Copy } from "./content-de";
import { en } from "./content-en";
import { ro } from "./content-ro";

export type { Copy };
export const COPY: Record<Lang, Copy> = { de, en, ro };
