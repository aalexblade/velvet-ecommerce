import "client-only";

import { createSupabaseBrowserClient } from "@/shared/api/supabase/browserClient";
import { getArticles as fetchArticles } from "./api/getArticles";
import type { Article } from "./model/types";

export const getArticles = async (): Promise<Article[]> => {
  return fetchArticles(createSupabaseBrowserClient());
};
