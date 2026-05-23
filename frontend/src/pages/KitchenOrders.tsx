import { useState, useEffect } from "react"
import { Clock, CheckCircle } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { getPendingOrders, updateOrderStatus } from "../api/orderService"
import type { Order } from "../types"

export default function KitchenOrders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  const fetchOrders = () => {
    if (!user?.restaurant_id) return
    getPendingOrders(user.restaurant_id)
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  // Poll for new orders every 10 seconds
  useEffect(() => {
    fetchOrders()
    const interval = setInterval(fetchOrders, 10000)
    return () => clearInterval(interval)
  }, [user])

  const handleMarkReady = async (orderId: string) => {
    try {
      await updateOrderStatus(orderId, "ready")
      setOrders(orders.filter((o) => o.id !== orderId))
    } catch {}
  }

  const handleUpdateETA = async (orderId: string, _mins: string) => {
    // Backend doesn't have an endpoint specifically for ETA right now,
    // but in a real app we'd send the ETA. For now, we just acknowledge preparing.
    try {
      await updateOrderStatus(orderId, "preparing")
      fetchOrders()
    } catch {}
  }

  return (
    <div>
      <div className="header">
        <div>
          <h2>Cocina</h2>
          <p>{orders.length} pedidos en cola</p>
        </div>
        <div className="header-btn">🍳</div>
      </div>

      <div className="page-white">
        <h3 className="mb-4">Pedidos Pendientes</h3>

        {loading ? (
          <p className="text-center">Cargando órdenes...</p>
        ) : orders.length === 0 ? (
          <div className="text-center" style={{ padding: "40px 0" }}>
            <div style={{ fontSize: "50px", opacity: 0.5 }}>✅</div>
            <p className="mt-3">¡Cocina limpia, no hay pedidos!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map((order) => {
              const minutesAgo = Math.floor((new Date().getTime() - new Date(order.created_at ?? "").getTime()) / 60000)

              return (
                <div key={order.id} className="card" style={{ borderLeft: "6px solid var(--primary-color)", marginBottom: 0 }}>
                  <div className="flex justify-between items-center mb-3 pb-2" style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <h3 style={{ margin: 0, fontSize: "18px" }}>
                      Mesa {order.table_session?.table?.number ?? "?"}
                    </h3>
                    <span className="badge badge-blue flex items-center gap-1">
                      <Clock size={14} /> Hace {minutesAgo} min
                    </span>
                  </div>

                  <div className="flex flex-col gap-3">
                    {order.items?.map((item) => (
                      <div key={item.id}>
                        <div className="flex items-center gap-2">
                          <span style={{ fontSize: "20px" }}>{item.dish?.description ?? "🍽️"}</span>
                          <h4 style={{ fontSize: "16px", margin: 0 }}>
                            {item.quantity}x {item.dish?.name}
                          </h4>
                        </div>
                        {item.modifications && (
                          <div className="mt-1 ml-8 p-2" style={{ backgroundColor: "#FFF5F6", borderRadius: "8px", border: "1px dashed var(--danger-color)" }}>
                            <p style={{ margin: 0, fontSize: "13px", color: "var(--danger-color)", fontWeight: 800 }}>
                              {item.modifications}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 mt-4 pt-4" style={{ borderTop: "1px solid var(--border-color)" }}>
                    <div style={{ flex: 1 }}>
                      <input
                        type="number"
                        placeholder="Tiempo (Min)"
                        onChange={(e) => handleUpdateETA(order.id, e.target.value)}
                        disabled={order.status === "preparing"}
                      />
                    </div>
                    <button
                      className="btn btn-success"
                      style={{ flex: 1, padding: "14px" }}
                      onClick={() => handleMarkReady(order.id)}
                    >
                      <CheckCircle size={18} /> ¡Listo!
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
