"use server";

import {
  createOrder,
  type CreateOrderInput,
  type CreateOrderItemInput,
  type CreateOrderResult,
} from "@/entities/order/server";

export type SubmitOrderState =
  | { ok: true; order: CreateOrderResult }
  | {
      ok: false;
      code: "VALIDATION" | "OUT_OF_STOCK" | "UNAVAILABLE" | "SERVER_ERROR";
      message: string;
    };

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function notifyTelegramOrder(
  order: CreateOrderResult,
  input: CreateOrderInput,
): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const totalItems = input.items.reduce(
    (acc: number, item: CreateOrderItemInput) => acc + item.quantity,
    0,
  );

  const lines = [
    "🛍 <b>Нове замовлення</b>",
    `ID: <code>${order.orderId}</code>`,
    `Клієнт: ${escapeHtml(input.firstName)} ${escapeHtml(input.lastName)}`,
    `Телефон: <code>${escapeHtml(input.phone)}</code>`,
    `Доставка: ${escapeHtml(input.city)}, ${escapeHtml(input.deliveryWarehouse)}`,
    `Оплата: ${escapeHtml(input.paymentMethod)}`,
    `Позицій: ${totalItems} шт.`,
    `Разом до сплати: <b>${order.grandTotal} грн</b> (доставка: ${order.shippingCost} грн)`,
  ];

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines.join("\n"),
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Telegram notification failed", {
      status: res.status,
      orderId: order.orderId,
    });
  }
}

export async function submitOrderAction(
  input: CreateOrderInput,
): Promise<SubmitOrderState> {
  try {
    const order = await createOrder(input);

    // Сповіщення не повинно відкочувати замовлення і не має дублюватися при ретраї
    if (!order.isDuplicate) {
      try {
        await notifyTelegramOrder(order, input);
      } catch (notifyError) {
        console.error("Telegram notify error", notifyError);
      }
    }

    return { ok: true, order };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";

    if (msg === "INSUFFICIENT_STOCK") {
      return {
        ok: false,
        code: "OUT_OF_STOCK",
        message:
          "На жаль, одного з товарів уже немає в потрібній кількості на складі.",
      };
    }
    if (msg === "VARIANT_NOT_FOUND") {
      return {
        ok: false,
        code: "UNAVAILABLE",
        message:
          "Один із вибраних варіантів товару недоступний. Оновіть кошик.",
      };
    }
    if (err instanceof Error && err.name === "ZodError") {
      return {
        ok: false,
        code: "VALIDATION",
        message: "Перевірте коректність заповнених полів замовлення.",
      };
    }

    console.error("submitOrderAction failed", err);
    return {
      ok: false,
      code: "SERVER_ERROR",
      message: "Не вдалося оформити замовлення. Спробуйте ще раз за хвилину.",
    };
  }
}
