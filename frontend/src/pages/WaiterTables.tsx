import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getTables } from "../api/tableService"
import type { RestaurantTable } from "../types"

export default function WaiterTables() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [tables, setTables] = useState<RestaurantTable[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.restaurant_id) return
    getTables(user.restaurant_id)
      .then(setTables)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  const statusLabel = (s: RestaurantTable["status"]) =>
    s === "free" ? "Libre" : s === "occupied" ? "Ocupada" : "Esperando pago"

  const statusBadge = (s: RestaurantTable["status"]) =>
    s === "free" ? "badge-green" : s === "occupied" ? "badge-blue" : "badge-red"

  const statusColor = (s: RestaurantTable["status"]) =>
    s === "free" ? "var(--text-main)" : "var(--primary-color)"

  return (
    <div>
      <div className="header">
        <div>
          <h2>Mesas</h2>
          <p>Selecciona la mesa a atender</p>
        </div>
        <div className="header-btn">💁</div>
      </div>

      <div className="page-white">
        {loading ? (
          <p className="text-center">Cargando mesas...</p>
        ) : tables.length === 0 ? (
          <div className="text-center" style={{ padding: "40px 0" }}>
            <div style={{ fontSize: "48px" }}>🪑</div>
            <p className="mt-4">No hay mesas registradas aún.</p>
          </div>
        ) : (
          <div className="grid-2">
            {tables.map((table) => (
              <div
                key={table.id}
                className="card text-center card-clickable"
                style={{
                  marginBottom: 0,
                  border: table.status !== "free" ? "2px solid var(--primary-color)" : "1px solid var(--border-color)",
                }}
                onClick={() => navigate(`/waiter/order/${table.id}`)}
              >
                <div style={{ fontSize: "36px", marginBottom: "8px" }}>🪑</div>
                <h2 style={{ fontSize: "28px", color: statusColor(table.status), margin: "0 0 10px" }}>
                  Mesa {table.number}
                </h2>
                <span className={`badge ${statusBadge(table.status)}`}>{statusLabel(table.status)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
