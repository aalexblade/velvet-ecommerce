"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/shared/api/supabase/serverClient";
import type { AdminOrder } from "./model/adminTypes";

const ALLOWED_ORDER_STATUSES: ReadonlyArray<AdminOrder["status"]> = [
  "new",
  "processing",
  "shipped",
  "cancelled",
];

export {
  createOrder,
  createOrderInputSchema,
  type CreateOrderInput,
  type CreateOrderItemInput,
  type CreateOrderResult,
  type PaymentMethod,
} from "./api/createOrder";

async function requireAdminClient() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Необхідна авторизація для доступу до адмін-панелі.");
  }

  if (user.app_metadata?.role !== "admin") {
    throw new Error("Недостатньо прав адміністратора.");
  }

  return supabase;
}

export async function fetchAdminOrdersServer(): Promise<AdminOrder[]> {
  const supabase = await requireAdminClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items (*)
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching admin orders on server:", error);
    throw new Error(error.message);
  }

  return (data || []) as AdminOrder[];
}

export async function updateOrderStatusAction(
  orderId: string,
  status: AdminOrder["status"],
): Promise<void> {
  if (!orderId || typeof orderId !== "string") {
    throw new Error("Некоректний ідентифікатор замовлення.");
  }

  if (!ALLOWED_ORDER_STATUSES.includes(status)) {
    throw new Error("Неприпустимий статус замовлення.");
  }

  const supabase = await requireAdminClient();

  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId);

  if (error) {
    console.error("Error updating order status on server:", error);
    throw new Error(error.message);
  }

  revalidatePath("/admin/orders");
}
