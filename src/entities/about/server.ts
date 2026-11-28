import "server-only";

import { createSupabaseServerClient } from "@/shared/api/supabase/serverClient";
import { getAboutContent } from "./api/getAboutContent";
import type { AboutSection } from "./model/types";

export const getAboutContentServer = async (): Promise<AboutSection[]> => {
  const supabase = await createSupabaseServerClient();
  return getAboutContent(supabase);
};
