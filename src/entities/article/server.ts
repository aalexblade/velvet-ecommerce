import "server-only";

import { createSupabasePublicServerClient } from "@/shared/api/supabase/publicServerClient";
import { getArticles } from "./api/getArticles";
import type { Article } from "./model/types";

export const getArticlesServer = async (): Promise<Article[]> => {
  const supabase = createSupabasePublicServerClient();
  return getArticles(supabase);
};
