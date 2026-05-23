import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import QRCode from "react-qr-code"
import { Plus, Minus, ChevronLeft, Send } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { getDishes } from "../api/menuService"
import { openSession } from "../api/tableService"
import { createOrder } from "../api/orderService"
import type { Dish, LocalOrderItem } from "../types"

export default function WaiterOrder() {
  const { tableId } = useParams<{ tableId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [dishes, setDishes] = useState<Dish[]>([])
  const [orderItems, setOrderItems] = useState<LocalOrderItem[]>([])
  const [showQR, setShowQR] = useState(false)
  const [sessionId, setSessionId] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (!user?.restaurant_id) return
    getDishes(user.restaurant_id)
      .then(setDishes)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  const handleAddDish = (dish: Dish) => {
    setOrderItems([...orderItems, {
      uniqueId: `${dish.id}-${Date.now()}`,
      dish,
      removedIngredients: [],
    }])
  }

  const handleToggleIngredient = (uid: string, ingredientName: string) => {
    setOrderItems(orderItems.map((item) => {
      if (item.uniqueId !== uid) return item
      const removed = item.removedIngredients.includes(ingredientName)
        ? item.removedIngredients.filter((n) => n !== ingredientName)
        : [...item.removedIngredients, ingredientName]
      return { ...item, removedIngredients: removed }
    }))
  }

  const handleSendToKitchen = async () => {
    if (!tableId || !user) return
    setSending(true)
    try {
      // 1. Open table session
      const session = await openSession(tableId)
      setSessionId(session.id)

      // 2. Create order with all items
      const apiItems = orderItems.map((item) => ({
        dish_id: item.dish.id,
        quantity: 1,
        unit_price: item.dish.price,
        modifications: item.removedIngredients.length > 0 ? `SIN: ${item.removedIngredients.join(", ")}` : undefined,
      }))

      await createOrder({
        table_session_id: session.id,
        waiter_id: user.id,
        items: apiItems,
      })

      setShowQR(true)
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Error al enviar. ¿Ya hay una sesión abierta?"
      alert(msg)
    } finally {
      setSending(false)
    }
  }

  const qrUrl = `${window.location.origin}/#/customer/${sessionId}`

  return (
    <div>
      <div className="header">
        <button className="header-btn" onClick={() => navigate(-1)} style={{ background: "rgba(255,255,255,0.2)" }}>
          <ChevronLeft size={24} />
        </button>
        <div style={{ textAlign: "center" }}>
          <h2>Mesa</h2>
        </div>
        <div style={{ width: 42 }} />
      </div>

      <div className="page-white" style={{ paddingBottom: showQR ? "40px" : "100px" }}>
        {showQR ? (
          <div className="text-center">
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>✅</div>
            <h2 style={{ color: "var(--success-color)" }}>¡Enviado a Cocina!</h2>
            <p>Muestra este código QR al cliente para que siga su orden.</p>
            <div className="qr-wrap mt-4 mb-4" style={{ display: "inline-flex" }}>
              <QRCode value={qrUrl} size={220} fgColor="var(--text-main)" />
            </div>
            <button className="btn btn-primary" onClick={() => navigate("/waiter/tables")}>
              Volver a Mesas
            </button>
          </div>
        ) : (
          <>
            <h3 style={{ marginBottom: "12px" }}>Platillos del Menú</h3>
            {loading ? (
              <p>Cargando menú...</p>
            ) : (
              <div className="flex gap-3" style={{ overflowX: "auto", paddingBottom: "12px", margin: "0 -24px", paddingLeft: "24px", paddingRight: "24px", scrollbarWidth: "none" }}>
                {dishes.map((dish) => (
                  <div
                    key={dish.id}
                    className="card card-clickable"
                    style={{ minWidth: "140px", marginBottom: 0, padding: "16px", textAlign: "center", flexShrink: 0 }}
                    onClick={() => handleAddDish(dish)}
                  >
                    <div style={{ fontSize: "48px", marginBottom: "8px" }}>{dish.description ?? "🍔"}</div>
                    <h4 style={{ fontSize: "14px", marginBottom: "4px" }}>{dish.name}</h4>
                    <span style={{ color: "var(--primary-color)", fontWeight: 800, fontSize: "15px" }}>${dish.price}</span>
                    <div style={{ marginTop: "12px", background: "var(--primary-light)", borderRadius: "50%", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", margin: "12px auto 0" }}>
                      <Plus size={18} color="var(--primary-color)" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between items-center mt-4 pt-4" style={{ borderTop: "1px solid var(--border-color)" }}>
              <h3 style={{ margin: 0 }}>Orden Actual</h3>
              <span className="badge badge-blue">{orderItems.length} items</span>
            </div>

            {orderItems.length === 0 ? (
              <div className="text-center" style={{ padding: "32px 0" }}>
                <div style={{ fontSize: "36px", opacity: 0.4 }}>🍽️</div>
                <p className="mt-2">Toca un platillo para agregarlo</p>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-3 mt-3">
                  {orderItems.map((item) => (
                    <div key={item.uniqueId} className="card" style={{ marginBottom: 0 }}>
                      <div className="flex justify-between items-center mb-2">
                        <div className="flex items-center gap-2">
                          <span style={{ fontSize: "24px" }}>{item.dish.description ?? "🍔"}</span>
                          <h4 style={{ marginBottom: 0 }}>{item.dish.name}</h4>
                        </div>
                        <button className="icon-btn" onClick={() => setOrderItems(orderItems.filter((o) => o.uniqueId !== item.uniqueId))}>
                          <Minus size={18} color="var(--danger-color)" />
                        </button>
                      </div>
                      <p style={{ fontSize: "13px", marginBottom: "10px", fontWeight: 600 }}>Toca para quitar ingrediente:</p>
                      <div className="flex gap-2" style={{ flexWrap: "wrap" }}>
                        {item.dish.ingredients?.map((ing) => {
                          const removed = item.removedIngredients.includes(ing.name)
                          return (
                            <span
                              key={ing.id}
                              onClick={() => handleToggleIngredient(item.uniqueId, ing.name)}
                              className={`badge ${removed ? "badge-red" : "badge-gray"}`}
                              style={{ cursor: "pointer", textDecoration: removed ? "line-through" : "none" }}
                            >
                              {ing.name}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <button className="btn btn-primary mt-4" onClick={handleSendToKitchen} disabled={sending}>
                  <Send size={18} /> {sending ? "Enviando..." : "Enviar a Cocina"}
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
