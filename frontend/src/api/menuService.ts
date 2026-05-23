import api from "./api"
import type { Category, Dish, Ingredient } from "../types"

export async function getCategories(restaurantId: string): Promise<Category[]> {
  const res = await api.get<Category[]>("/categories", {
    params: { restaurant_id: restaurantId },
  })
  return res.data
}

export async function createCategory(restaurantId: string, name: string): Promise<Category> {
  const res = await api.post<Category>("/categories", {
    restaurant_id: restaurantId,
    name,
  })
  return res.data
}

export async function getDishes(restaurantId: string): Promise<Dish[]> {
  const res = await api.get<Dish[]>("/dishes", {
    params: { restaurant_id: restaurantId },
  })
  return res.data
}

export async function createDish(payload: {
  category_id: string
  name: string
  description?: string
  price: number
  prep_time_min?: number
}): Promise<Dish> {
  const res = await api.post<Dish>("/dishes", payload)
  return res.data
}

export async function updateDish(
  dishId: string,
  payload: Partial<{ name: string; description: string; price: number; available: boolean }>
): Promise<Dish> {
  const res = await api.put<Dish>(`/dishes/${dishId}`, payload)
  return res.data
}

export async function deleteDish(dishId: string): Promise<void> {
  await api.delete(`/dishes/${dishId}`)
}

export async function addIngredient(payload: {
  dish_id: string
  name: string
  removable: boolean
}): Promise<Ingredient> {
  const res = await api.post<Ingredient>("/ingredients", payload)
  return res.data
}

export async function deleteIngredient(ingredientId: string): Promise<void> {
  await api.delete(`/ingredients/${ingredientId}`)
}
