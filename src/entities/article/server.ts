import "server-only";

import { createSupabaseServerClient } from "@/shared/api/supabase/serverClient";
import { getArticles } from "./api/getArticles";
import type { Article } from "./model/types";

export const getArticlesServer = async (): Promise<Article[]> => {
  const supabase = await createSupabaseServerClient();
  return getArticles(supabase);
};
