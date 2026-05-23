import api from "./api"
import type { RestaurantTable, TableSession } from "../types"

export async function getTables(restaurantId: string): Promise<RestaurantTable[]> {
  const res = await api.get<RestaurantTable[]>("/tables", {
    params: { restaurant_id: restaurantId },
  })
  return res.data
}

export async function openSession(tableId: string): Promise<TableSession> {
  const res = await api.post<TableSession>("/sessions/open", { table_id: tableId })
  return res.data
}

export async function closeSession(sessionId: string): Promise<TableSession> {
  const res = await api.post<TableSession>(`/sessions/${sessionId}/close`)
  return res.data
}

export async function getSession(sessionId: string): Promise<TableSession> {
  const res = await api.get<TableSession>(`/sessions/${sessionId}`)
  return res.data
}
