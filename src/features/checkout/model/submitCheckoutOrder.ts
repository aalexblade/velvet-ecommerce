import { submitOrderAction } from "../api/submitOrderAction";
import { notifyOrderTelegram } from "../api/notifyOrderTelegram";
import type { CartItem } from "@/entities/cart";
import type {
  CreateOrderItemPayload,
  CreateOrderPayload,
} from "@/entities/order";

interface SubmitCheckoutOrderParams {
  orderPayload: CreateOrderPayload;
  itemsPayload: CreateOrderItemPayload[];
  notification: {
    firstName: string;
    lastName: string;
    phone: string;
    city: string;
    warehouse: string;
    paymentMethod: string;
    totalPrice: number;
    shippingCost: number;
    grandTotal: number;
    items: CartItem[];
  };
}

export async function submitCheckoutOrder({
  orderPayload,
  itemsPayload,
  notification,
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

  const order = result.order;

  try {
    await notifyOrderTelegram({
      ...notification,
      orderId: order.orderId,
      totalPrice: order.totalPrice,
      shippingCost: order.shippingCost,
      grandTotal: order.grandTotal,
    });
  } catch (error) {
    // Помилка сповіщення не повинна скасовувати оформлене замовлення.
    console.error("Failed to transmit Telegram webhook alert:", error);
  }

  return order;
}
