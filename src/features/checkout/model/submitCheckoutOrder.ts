import { submitOrderAction } from "../api/submitOrderAction";
import type {
  CreateOrderItemPayload,
  CreateOrderPayload,
} from "@/entities/order";

interface SubmitCheckoutOrderParams {
  orderPayload: CreateOrderPayload;
  itemsPayload: CreateOrderItemPayload[];
}

export async function submitCheckoutOrder({
  orderPayload,
  itemsPayload,
}: SubmitCheckoutOrderParams) {
  const result = await submitOrderAction({
    firstName: orderPayload.first_name,
    lastName: orderPayload.last_name,
    phone: orderPayload.phone,
    city: orderPayload.city,
    deliveryWarehouse: orderPayload.delivery_warehouse,
    paymentMethod: orderPayload.payment_method,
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
