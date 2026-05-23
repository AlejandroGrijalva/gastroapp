import { useState, useEffect } from "react"
import { DollarSign, TrendingUp, Calendar } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { getCashReports, generateCashReport } from "../api/cashService"
import type { CashReport } from "../types"

export default function Sales() {
  const { user, restaurant } = useAuth()
  const [reports, setReports] = useState<CashReport[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  const fetchReports = () => {
    if (!user?.restaurant_id) return
    getCashReports(user.restaurant_id)
      .then(setReports)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchReports()
  }, [user])

  const handleGenerateCut = async () => {
    if (!user?.restaurant_id) return
    setGenerating(true)
    try {
      // YYYY-MM-DD
      const dateStr = new Date().toISOString().split("T")[0]
      await generateCashReport({
        restaurant_id: user.restaurant_id,
        user_id: user.id,
        date: dateStr,
      })
      fetchReports() // reload list
    } catch (err: any) {
      alert(err?.response?.data?.message ?? "Error generando el corte. Tal vez ya existe para hoy.")
    } finally {
      setGenerating(false)
    }
  }

  // Calculate total week assuming reports are the last week for simplicity
  const weekTotal = reports.reduce((acc, r) => acc + r.grand_total, 0)

  return (
    <div>
      <div className="header">
        <div>
          <h2>Cortes de Caja</h2>
          <p>Registro de ventas diarias</p>
        </div>
        <div className="header-btn">💰</div>
      </div>

      <div className="page-white">
        <div className="card text-center" style={{ backgroundColor: "var(--primary-color)", color: "white", padding: "28px 20px", border: "none" }}>
          <h3 style={{ color: "rgba(255,255,255,0.8)", fontWeight: 600, fontSize: "14px", textTransform: "uppercase", letterSpacing: "1px", margin: 0 }}>Histórico Reciente</h3>
          <h1 style={{ color: "white", fontSize: "42px", margin: "12px 0", fontWeight: 800 }}>${weekTotal.toFixed(2)}</h1>
          <div className="flex items-center justify-center gap-2" style={{ backgroundColor: "rgba(255,255,255,0.2)", padding: "6px 14px", borderRadius: "100px", display: "inline-flex" }}>
            <TrendingUp size={16} />
            <p style={{ color: "white", marginBottom: 0, fontWeight: 600, fontSize: "13px" }}>Buen ritmo de ventas</p>
          </div>
        </div>

        <div className="flex justify-between items-center mt-6 mb-4">
          <h3 style={{ margin: 0 }}>Cortes Realizados</h3>
        </div>

        {loading ? (
          <p className="text-center">Cargando cortes...</p>
        ) : reports.length === 0 ? (
          <div className="text-center" style={{ padding: "24px 0" }}>
            <p>No hay cortes generados.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {reports.map((cut) => {
              const isToday = cut.date === new Date().toISOString().split("T")[0]
              return (
                <div key={cut.id} className="card flex items-center justify-between" style={{ padding: "16px", marginBottom: 0 }}>
                  <div className="flex items-center gap-3">
                    <div className="icon-btn" style={{ background: "var(--primary-light)", color: "var(--primary-color)" }}>
                      <Calendar size={18} />
                    </div>
                    <div>
                      <h4 style={{ marginBottom: "2px", fontSize: "15px" }}>{isToday ? "Hoy" : cut.date}</h4>
                      <p style={{ margin: 0, fontSize: "12px" }}>Por: {cut.user?.name ?? "Admin"}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span style={{ fontWeight: 800, color: "var(--primary-color)", fontSize: "18px" }}>${Number(cut.grand_total).toFixed(2)}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <button className="btn btn-outline mt-6" style={{ color: "var(--primary-color)", borderColor: "var(--primary-color)" }} onClick={handleGenerateCut} disabled={generating}>
          <DollarSign size={20} /> {generating ? "Generando..." : "Generar Corte de Hoy"}
        </button>
      </div>
    </div>
  )
}
