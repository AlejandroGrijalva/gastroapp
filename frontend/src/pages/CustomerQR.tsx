import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import { Bell, CreditCard, DollarSign } from "lucide-react"
import { getSession } from "../api/tableService"
import type { TableSession, Order } from "../types"

export default function CustomerQR() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const [session, setSession] = useState<TableSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [hasCalledWaiter, setHasCalledWaiter] = useState(false)

  const fetchSession = () => {
    if (!sessionId) return
    getSession(sessionId)
      .then(setSession)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchSession()
    const interval = setInterval(fetchSession, 10000)
    return () => clearInterval(interval)
  }, [sessionId])

  if (loading) return <div className="page text-center"><p>Cargando orden...</p></div>
  if (!session) return <div className="page text-center"><p>Sesión no encontrada.</p></div>

  // Calculate totals and status
  const allOrders = session.orders ?? []
  const allItems = allOrders.flatMap((o) => o.items ?? [])
  const total = allItems.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0)

  // Find longest ETA from pending/preparing orders
  const pendingOrders = allOrders.filter((o) => o.status === "pending" || o.status === "preparing")
  const maxEta = pendingOrders.length > 0
    ? Math.max(...pendingOrders.map((o) => o.estimated_time_min ?? 15))
    : 0

  const allReady = allOrders.length > 0 && pendingOrders.length === 0

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "var(--primary-color)" }}>
      <div className="header justify-center" style={{ paddingBottom: "32px" }}>
        <h2 style={{ fontSize: "28px" }}>Mi Orden</h2>
      </div>

      <div className="page-white" style={{ borderRadius: "40px 40px 0 0", paddingBottom: "40px" }}>
        <div className="text-center mb-4">
          <p style={{ fontWeight: 600, color: "var(--primary-color)", textTransform: "uppercase", letterSpacing: "1px", fontSize: "12px" }}>
            Estatus de la mesa {session.table?.number}
          </p>
        </div>

        {allOrders.length === 0 ? (
          <div className="card text-center" style={{ border: "1px dashed var(--border-color)" }}>
            <p>Aún no hay pedidos en esta mesa.</p>
          </div>
        ) : (
          <>
            <div className="card text-center mb-4" style={{ border: "2px solid var(--primary-color)", boxShadow: "0 10px 30px var(--primary-shadow)" }}>
              {allReady ? (
                <>
                  <div style={{ fontSize: "56px", marginBottom: "8px" }}>😋</div>
                  <p style={{ fontSize: "18px", fontWeight: 700, color: "var(--success-color)", margin: 0 }}>¡Todo servido!</p>
                  <p style={{ fontSize: "14px", marginTop: "4px" }}>Disfruta tus alimentos</p>
                </>
              ) : (
                <>
                  <h2 style={{ fontSize: "64px", color: "var(--primary-color)", margin: "0", lineHeight: "1" }}>{maxEta}</h2>
                  <p style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-main)", marginTop: "8px" }}>Minutos Estimados</p>
                  <div className="badge badge-blue mt-2" style={{ padding: "8px 16px", fontSize: "14px" }}>👨‍🍳 Preparando en cocina</div>
                </>
              )}
            </div>

            <div className="card mb-4" style={{ marginBottom: 0 }}>
              <h3 style={{ borderBottom: "1px solid var(--border-color)", paddingBottom: "12px", marginBottom: "12px" }}>Tus Platillos</h3>
              {allItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-2">
                  <div>
                    <span style={{ fontWeight: 700, fontSize: "15px" }}>{item.quantity}x {item.dish?.name}</span>
                    {item.modifications && (
                      <p style={{ fontSize: "12px", color: "var(--danger-color)", margin: "2px 0 0 0", fontWeight: 600 }}>{item.modifications}</p>
                    )}
                  </div>
                  <span style={{ fontWeight: 700 }}>${(item.unit_price * item.quantity).toFixed(2)}</span>
                </div>
              ))}

              <div className="flex justify-between items-center mt-4 pt-4" style={{ borderTop: "2px dashed var(--border-color)" }}>
                <span style={{ fontWeight: 800, fontSize: "18px" }}>Total a pagar</span>
                <span style={{ fontWeight: 800, fontSize: "24px", color: "var(--primary-color)" }}>${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="grid-2 mt-4">
              <button
                className="btn btn-outline"
                style={{ flexDirection: "column", padding: "16px", height: "auto", opacity: hasCalledWaiter ? 0.6 : 1 }}
                onClick={() => setHasCalledWaiter(true)}
                disabled={hasCalledWaiter}
              >
                <Bell size={24} color={hasCalledWaiter ? "var(--text-muted)" : "var(--primary-color)"} />
                <span style={{ marginTop: "8px", fontSize: "13px", fontWeight: 700 }}>{hasCalledWaiter ? "Mesero Llamado" : "Llamar Mesero"}</span>
              </button>

              <button
                className="btn btn-primary"
                style={{ flexDirection: "column", padding: "16px", height: "auto" }}
                onClick={() => setShowPaymentModal(true)}
              >
                <DollarSign size={24} />
                <span style={{ marginTop: "8px", fontSize: "13px", fontWeight: 700 }}>Pagar Cuenta</span>
              </button>
            </div>
          </>
        )}

        {showPaymentModal && (
          <div className="card text-center mt-4" style={{ border: "2px solid var(--primary-color)", animation: "fadeIn 0.3s ease" }}>
            <h3 style={{ fontSize: "18px", marginBottom: "16px" }}>Método de Pago</h3>
            <div className="flex flex-col gap-3">
              <button className="btn btn-outline" style={{ display: "flex", flexDirection: "column", padding: "16px", background: "#F8F8F8" }}>
                <strong style={{ fontSize: "14px" }}>Transferencia (CLABE)</strong>
                <span style={{ fontSize: "18px", letterSpacing: "2px", margin: "8px 0", color: "var(--primary-color)", fontWeight: 800 }}>012 345 6789 0123 4567</span>
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Toca para copiar número</span>
              </button>

              <button className="btn btn-primary" style={{ padding: "16px" }}>
                <CreditCard size={20} style={{ marginRight: "10px" }} />
                Terminal Bancaria
              </button>
              <p style={{ fontSize: "12px", marginTop: "8px", marginBottom: 0 }}>El mesero llevará la terminal a tu mesa.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
