import { useState, useEffect } from "react"
import { Users, BookOpen, DollarSign, TrendingUp } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getStaff } from "../api/staffService"
import { getDishes } from "../api/menuService"
import { getCashReports } from "../api/cashService"
import type { CashReport } from "../types"

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { user, restaurant } = useAuth()
  const [staffCount, setStaffCount] = useState<number | null>(null)
  const [dishCount, setDishCount] = useState<number | null>(null)
  const [todaySales, setTodaySales] = useState<number>(0)

  useEffect(() => {
    if (!user?.restaurant_id) return
    getStaff(user.restaurant_id).then((data) => setStaffCount(data.length)).catch(() => {})
    getDishes(user.restaurant_id).then((data) => setDishCount(data.length)).catch(() => {})
    getCashReports(user.restaurant_id)
      .then((reports: CashReport[]) => {
        const today = reports[0]
        setTodaySales(today?.grand_total ?? 0)
      })
      .catch(() => {})
  }, [user])

  return (
    <div>
      <div className="header">
        <div>
          <h2>{restaurant?.name ?? "Mi Restaurante"}</h2>
          <p>Bienvenido, {user?.name} 👋</p>
        </div>
        <div className="header-btn">🧑‍💼</div>
      </div>

      <div className="page-white">
        {/* Sales card */}
        <div className="card" style={{ backgroundColor: "var(--primary-color)", border: "none", marginBottom: "24px" }}>
          <p style={{ color: "rgba(255,255,255,0.7)", margin: "0 0 4px", fontSize: "13px", fontWeight: 600 }}>VENTAS DE HOY</p>
          <h1 style={{ color: "white", fontSize: "40px", margin: "0 0 12px" }}>
            ${todaySales.toFixed(2)}
          </h1>
          <div className="flex items-center gap-2">
            <TrendingUp size={16} color="rgba(255,255,255,0.8)" />
            <span style={{ color: "rgba(255,255,255,0.8)", fontSize: "13px", fontWeight: 600 }}>Actualizado en tiempo real</span>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid-2" style={{ marginBottom: "24px" }}>
          <div className="card text-center" style={{ marginBottom: 0 }}>
            <p style={{ fontSize: "13px", margin: "0 0 4px" }}>Personal</p>
            <h2 style={{ fontSize: "32px", color: "var(--primary-color)", margin: 0 }}>{staffCount ?? "—"}</h2>
          </div>
          <div className="card text-center" style={{ marginBottom: 0 }}>
            <p style={{ fontSize: "13px", margin: "0 0 4px" }}>Platillos</p>
            <h2 style={{ fontSize: "32px", color: "var(--primary-color)", margin: 0 }}>{dishCount ?? "—"}</h2>
          </div>
        </div>

        <h3>Acciones Rápidas</h3>
        <div className="flex flex-col gap-3 mt-2">
          <div className="card card-clickable flex items-center gap-3" style={{ marginBottom: 0 }} onClick={() => navigate("/staff")}>
            <div style={{ width: 46, height: 46, borderRadius: 14, background: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary-color)", flexShrink: 0 }}>
              <Users size={22} />
            </div>
            <div>
              <h4 style={{ marginBottom: 2 }}>Trabajadores</h4>
              <p style={{ margin: 0, fontSize: "13px" }}>Agrega meseros y cocineros</p>
            </div>
          </div>

          <div className="card card-clickable flex items-center gap-3" style={{ marginBottom: 0 }} onClick={() => navigate("/menu")}>
            <div style={{ width: 46, height: 46, borderRadius: 14, background: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary-color)", flexShrink: 0 }}>
              <BookOpen size={22} />
            </div>
            <div>
              <h4 style={{ marginBottom: 2 }}>Menú de Comida</h4>
              <p style={{ margin: 0, fontSize: "13px" }}>Platillos, precios e ingredientes</p>
            </div>
          </div>

          <div className="card card-clickable flex items-center gap-3" style={{ marginBottom: 0 }} onClick={() => navigate("/sales")}>
            <div style={{ width: 46, height: 46, borderRadius: 14, background: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary-color)", flexShrink: 0 }}>
              <DollarSign size={22} />
            </div>
            <div>
              <h4 style={{ marginBottom: 2 }}>Cortes de Caja</h4>
              <p style={{ margin: 0, fontSize: "13px" }}>Historial de ganancias</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
