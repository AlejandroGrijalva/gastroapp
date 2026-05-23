import api from "./api"
import type { AuthUser } from "../types"

export async function getStaff(restaurantId: string): Promise<AuthUser[]> {
  const res = await api.get<AuthUser[]>("/users", {
    params: { restaurant_id: restaurantId },
  })
  return res.data
}

export async function createStaff(payload: {
  restaurant_id: string
  name: string
  email: string
  password: string
  role: "waiter" | "kitchen"
}): Promise<AuthUser> {
  const res = await api.post<AuthUser>("/users", payload)
  return res.data
}

export async function deleteStaff(userId: string): Promise<void> {
  await api.delete(`/users/${userId}`)
}
