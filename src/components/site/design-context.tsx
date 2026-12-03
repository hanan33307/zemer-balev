import { createContext, useContext } from "react";

import { DEFAULT_DESIGN } from "@/lib/design";
import type { Design, Texts } from "@/lib/design";

// Anything drawn outside a provider (tests, for instance) looks like the original site.
export const DesignContext = createContext<Design>(DEFAULT_DESIGN);

export function useDesign(): Design {
  return useContext(DesignContext);
}

export function useTexts(): Texts {
  return useContext(DesignContext).texts;
}
