import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/shared/api/supabase/serverClient";

async function loginAdminAction(formData: FormData) {
  "use server";

  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    redirect("/admin/login?error=missing_credentials");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    redirect("/admin/login?error=invalid_credentials");
  }

  if (data.user.app_metadata?.role !== "admin") {
    await supabase.auth.signOut();
    redirect("/admin/login?error=forbidden");
  }

  redirect("/admin/orders");
}

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

const ERROR_MESSAGES: Record<string, string> = {
  missing_credentials: "Введіть email та пароль.",
  invalid_credentials: "Невірний email або пароль.",
  forbidden: "Цей акаунт не має прав адміністратора.",
};

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && user.app_metadata?.role === "admin") {
    redirect("/admin/orders");
  }

  const { error } = await searchParams;
  const errorMessage = error ? ERROR_MESSAGES[error] || "Помилка входу." : null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16 bg-zinc-50 font-sans text-zinc-900">
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-8 shadow-xs">
        <h1 className="text-xl font-black uppercase tracking-tight text-zinc-950">
          Вхід в адмін-панель
        </h1>
        <p className="text-xs text-zinc-500 mt-1 mb-6">
          Авторизація адміністратора Velvet Secrets
        </p>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        <form action={loginAdminAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-xs font-bold text-zinc-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="h-10 px-3 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-[#C8205C]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-xs font-bold text-zinc-700"
            >
              Пароль
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="h-10 px-3 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-[#C8205C]"
            />
          </div>

          <button
            type="submit"
            className="mt-2 h-10 px-4 rounded-lg bg-[#C8205C] text-white text-xs font-bold uppercase tracking-wider hover:opacity-95 transition-opacity cursor-pointer"
          >
            Увійти
          </button>
        </form>
      </div>
    </div>
  );
}
