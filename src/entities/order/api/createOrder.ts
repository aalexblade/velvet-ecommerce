import "server-only";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/shared/api/supabase/adminServerClient";

export const createOrderInputSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(7).max(32),
  city: z.string().trim().min(1).max(120),
  deliveryWarehouse: z.string().trim().min(1).max(200),
  paymentMethod: z.string().trim().min(1).max(60),
  items: z
    .array(
      z.object({
        variantId: z.number().int().positive(),
        quantity: z.number().int().positive().max(50),
      }),
    )
    .min(1)
    .max(50),
});

export type CreateOrderInput = z.infer<typeof createOrderInputSchema>;
export type CreateOrderItemInput = CreateOrderInput["items"][number];

export interface CreateOrderResult {
  orderId: string;
  totalPrice: number;
  shippingCost: number;
  grandTotal: number;
  status: string;
}

export async function createOrder(
  rawInput: CreateOrderInput,
): Promise<CreateOrderResult> {
  const input = createOrderInputSchema.parse(rawInput);
  const supabase = createSupabaseAdminClient();

  const { data, error } = await supabase.rpc("create_order_atomic", {
    p_first_name: input.firstName,
    p_last_name: input.lastName,
    p_phone: input.phone,
    p_city: input.city,
    p_delivery_warehouse: input.deliveryWarehouse,
    p_payment_method: input.paymentMethod,
    p_items: input.items.map((item) => ({
      variant_id: item.variantId,
      quantity: item.quantity,
    })),
  });

  if (error) {
    if (error.message.includes("INSUFFICIENT_STOCK")) {
      throw new Error("INSUFFICIENT_STOCK");
    }
    if (error.message.includes("VARIANT_NOT_FOUND")) {
      throw new Error("VARIANT_NOT_FOUND");
    }
    throw new Error(`RPC_CREATE_ORDER_FAILED: ${error.message}`);
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.order_id) {
    throw new Error("RPC_CREATE_ORDER_EMPTY");
  }

  return {
    orderId: String(row.order_id),
    totalPrice: Number(row.total_price),
    shippingCost: Number(row.shipping_cost),
    grandTotal: Number(row.grand_total),
    status: String(row.status),
  };
}
