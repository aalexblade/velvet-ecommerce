import "server-only";

import { createSupabasePublicServerClient } from "@/shared/api/supabase/publicServerClient";
import { getAboutContent } from "./api/getAboutContent";
import type { AboutSection } from "./model/types";

export const getAboutContentServer = async (): Promise<AboutSection[]> => {
  const supabase = createSupabasePublicServerClient();
  return getAboutContent(supabase);
};
