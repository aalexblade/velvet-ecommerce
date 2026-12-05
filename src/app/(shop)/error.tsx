"use client";

import { useEffect } from "react";
import Link from "next/link";

interface ShopErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ShopError({ error, reset }: ShopErrorProps) {
  useEffect(() => {
    console.error("Помилка в розділі магазину:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center font-sans pt-28 pb-20">
      <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight text-zinc-900">
        Щось пішло не так
      </h2>
      <p className="mt-2 max-w-md text-xs md:text-sm text-zinc-500 font-light leading-relaxed">
        Не вдалося завантажити сторінку. Спробуйте оновити її або поверніться на
        головну.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="bg-[#C8205C] hover:bg-[#b01a50] text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-md transition-colors cursor-pointer"
        >
          Спробувати ще раз
        </button>
        <Link
          href="/"
          className="border border-zinc-200 hover:border-zinc-300 text-zinc-700 text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-md transition-colors"
        >
          На головну
        </Link>
      </div>
    </div>
  );
}