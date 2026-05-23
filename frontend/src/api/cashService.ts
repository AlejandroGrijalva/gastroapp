import api from "./api"
import type { CashReport } from "../types"

export async function getCashReports(restaurantId: string): Promise<CashReport[]> {
  const res = await api.get<CashReport[]>("/cash-reports", {
    params: { restaurant_id: restaurantId },
  })
  return res.data
}

export async function generateCashReport(payload: {
  restaurant_id: string
  user_id: string
  date: string
}): Promise<CashReport> {
  const res = await api.post<CashReport>("/cash-reports/generate", payload)
  return res.data
}
