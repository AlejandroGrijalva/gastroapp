import api from "./api"
import type { Restaurant, AuthUser } from "../types"

// Simulated login: finds user by email in a restaurant's user list
export async function loginUser(email: string, password: string): Promise<AuthUser> {
  // Since there's no /auth/login endpoint yet, we'll search by email across users
  const res = await api.get<AuthUser[]>("/users", { params: { email } })
  const found = res.data.find((u) => u.email === email)
  if (!found) throw new Error("Usuario no encontrado")
  return found
}

export async function registerRestaurant(name: string, phone?: string): Promise<Restaurant> {
  const res = await api.post<Restaurant>("/restaurants", { name, phone })
  return res.data
}

export async function getRestaurant(id: string): Promise<Restaurant> {
  const res = await api.get<Restaurant>(`/restaurants/${id}`)
  return res.data
}

export async function updateUserPassword(userId: string, newPassword: string): Promise<void> {
  await api.put(`/users/${userId}`, { password: newPassword })
}
