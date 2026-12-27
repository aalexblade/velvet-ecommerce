import "server-only";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/shared/api/supabase/adminServerClient";

const PAYMENT_METHODS = ["card", "cash"] as const;

const uaPhoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .refine((value) => /^(?:\+?380|0)\d{9}$/.test(value), {
    message: "INVALID_PHONE_FORMAT",
  });

const orderItemSchema = z.object({
  variantId: z.number().int().positive(),
  quantity: z.number().int().positive().max(50),
});

export const createOrderInputSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  phone: uaPhoneSchema,
  city: z.string().trim().min(1).max(120),
  deliveryWarehouse: z.string().trim().min(1).max(200),
  paymentMethod: z.enum(PAYMENT_METHODS),
  idempotencyKey: z.string().trim().uuid().optional(),
  items: z
    .array(orderItemSchema)
    .min(1)
    .max(50)
    .superRefine((items, ctx) => {
      const seen = new Set<number>();

      items.forEach((item, index) => {
        if (seen.has(item.variantId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "DUPLICATE_VARIANT_ID",
            path: [index, "variantId"],
          });
          return;
        }
        seen.add(item.variantId);
      });
    }),
});

export type CreateOrderInput = z.infer<typeof createOrderInputSchema>;
export type CreateOrderItemInput = CreateOrderInput["items"][number];
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface CreateOrderResult {
  orderId: string;
  totalPrice: number;
  shippingCost: number;
  grandTotal: number;
  status: string;
  isDuplicate: boolean;
}

interface RpcCreateOrderRow {
  order_id: string;
  total_price: number | string;
  shipping_cost: number | string;
  grand_total: number | string;
  status: string;
  is_duplicate: boolean;
}

function mapRpcError(error: { code?: string; message: string }): Error {
  const code = error.code ?? "";

  if (code === "P0001" || error.message.includes("INSUFFICIENT_STOCK")) {
    return new Error("INSUFFICIENT_STOCK");
  }
  if (code === "P0002" || error.message.includes("VARIANT_NOT_FOUND")) {
    return new Error("VARIANT_NOT_FOUND");
  }
  if (code === "22023") {
    return new Error("INVALID_ORDER_INPUT");
  }

  return new Error(`RPC_CREATE_ORDER_FAILED: ${error.message}`);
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
    p_idempotency_key: input.idempotencyKey ?? null,
  });

  if (error) {
    throw mapRpcError(error);
  }

  const rows = (
    Array.isArray(data) ? data : data ? [data] : []
  ) as RpcCreateOrderRow[];
  const row = rows[0];
  if (!row?.order_id) {
    throw new Error("RPC_CREATE_ORDER_EMPTY");
  }

  return {
    orderId: String(row.order_id),
    totalPrice: Number(row.total_price),
    shippingCost: Number(row.shipping_cost),
    grandTotal: Number(row.grand_total),
    status: String(row.status),
    isDuplicate: Boolean(row.is_duplicate),
  };
}
