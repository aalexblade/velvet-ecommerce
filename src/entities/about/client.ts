import "client-only";

import { createSupabaseBrowserClient } from "@/shared/api/supabase/browserClient";
import { getAboutContent as fetchAboutContent } from "./api/getAboutContent";
import type { AboutSection } from "./model/types";

export const getAboutContent = async (): Promise<AboutSection[]> => {
  return fetchAboutContent(createSupabaseBrowserClient());
};
