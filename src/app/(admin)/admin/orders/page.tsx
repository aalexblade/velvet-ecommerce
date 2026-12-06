import { redirect } from "next/navigation";
import { fetchAdminOrdersServer } from "@/entities/order/server";
import AdminOrdersClient from "./AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  let initialOrders;

  try {
    initialOrders = await fetchAdminOrdersServer();
  } catch {
    redirect("/admin/login");
  }

  return <AdminOrdersClient initialOrders={initialOrders} />;
}
