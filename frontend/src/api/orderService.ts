import api from "./api"
import type { Order } from "../types"

export async function getPendingOrders(restaurantId: string): Promise<Order[]> {
  const res = await api.get<Order[]>("/orders/pending", {
    params: { restaurant_id: restaurantId },
  })
  return res.data
}

export async function createOrder(payload: {
  table_session_id: string
  waiter_id: string
  estimated_time_min?: number
  items: {
    dish_id: string
    quantity: number
    unit_price: number
    modifications?: string
  }[]
}): Promise<Order> {
  const res = await api.post<Order>("/orders", payload)
  return res.data
}

export async function updateOrderStatus(
  orderId: string,
  status: "pending" | "preparing" | "ready" | "delivered"
): Promise<Order> {
  const res = await api.patch<Order>(`/orders/${orderId}/status`, { status })
  return res.data
}
