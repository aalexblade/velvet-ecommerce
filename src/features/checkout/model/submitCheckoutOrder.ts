import { submitOrderAction } from "../api/submitOrderAction";
import type {
  CreateOrderItemPayload,
  CreateOrderPayload,
} from "@/entities/order";

type PaymentMethod = "card" | "cash";

function toPaymentMethod(value: string): PaymentMethod {
  if (value === "card" || value === "cash") {
    return value;
  }
  throw new Error("INVALID_PAYMENT_METHOD");
}

interface SubmitCheckoutOrderParams {
  orderPayload: CreateOrderPayload;
  itemsPayload: CreateOrderItemPayload[];
  idempotencyKey?: string;
}

export async function submitCheckoutOrder({
  orderPayload,
  itemsPayload,
  idempotencyKey,
}: SubmitCheckoutOrderParams) {
  const result = await submitOrderAction({
    firstName: orderPayload.first_name,
    lastName: orderPayload.last_name,
    phone: orderPayload.phone,
    city: orderPayload.city,
    deliveryWarehouse: orderPayload.delivery_warehouse,
    paymentMethod: toPaymentMethod(orderPayload.payment_method),
    idempotencyKey,
    items: itemsPayload.map((item) => ({
      variantId: Number(item.variant_id),
      quantity: item.quantity,
    })),
  });

  if (!result.ok) {
    throw new Error(result.message);
  }

  return result.order;
}
