import { useState } from "react"
import { useNavigate } from "react-router-dom"
import api from "../api/api"
import type { Restaurant, AuthUser } from "../types"
import { useAuth } from "../context/AuthContext"

function toDomain(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/g, "")
}

export default function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [restaurantName, setRestaurantName] = useState("")
  const [ownerName, setOwnerName] = useState("")
  const [ownerEmail, setOwnerEmail] = useState("")
  const [password, setPassword] = useState("")
  const [suffix, setSuffix] = useState("") // e.g. "ncg" for a second location
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const baseDomain = toDomain(restaurantName)
  const domain = suffix ? `${baseDomain}${suffix}` : baseDomain
  const fullEmail = ownerEmail || (domain ? `admin@${domain}.com` : "")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!domain) { setError("El nombre del restaurante no puede generar un dominio válido."); return }

    setLoading(true)
    try {
      const response = await api.post("/register", {
        restaurant_name: restaurantName,
        restaurant_domain: domain,
        user_name: ownerName,
        user_email: fullEmail,
        password,
      })

      const { user, restaurant, token } = response.data
      login(user, restaurant, token)
      navigate("/dashboard")
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.response?.data?.errors
      if (err?.response?.status === 422 && typeof msg === 'object' && msg.restaurant_domain) {
        setError("Ese dominio ya está en uso. Por favor, selecciona un sufijo de ubicación (ej. norte, gdl).")
      } else {
        setError(msg ? JSON.stringify(msg) : "Error al registrar. Intenta con otro nombre de dominio.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-hero" style={{ padding: "48px 24px 80px" }}>
        <div className="login-hero-emoji">🏪</div>
        <h1>Nuevo Restaurante</h1>
        <p>Crea tu cuenta y empieza a gestionar tu negocio</p>
      </div>

      <div className="login-form-panel">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nombre del Restaurante</label>
            <input
              type="text"
              placeholder="Ej. Tacos Joel"
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
              required
            />
            {domain && (
              <p style={{ marginTop: "6px", marginBottom: 0, fontSize: "13px", color: "var(--primary-color)", fontWeight: 600 }}>
                🌐 Dominio: <strong>{domain}.com</strong>
              </p>
            )}
          </div>

          {restaurantName && (
            <div className="form-group">
              <label>Sufijo de ubicación (opcional)</label>
              <input
                type="text"
                placeholder="Ej. gdl, ncg, norte (si hay otro igual)"
                value={suffix}
                onChange={(e) => setSuffix(toDomain(e.target.value))}
              />
              <p style={{ marginTop: "6px", marginBottom: 0, fontSize: "12px", color: "var(--text-muted)" }}>
                Si ya existe otro restaurante con ese nombre, agrega un sufijo para diferenciarlo.
              </p>
            </div>
          )}

          <div className="form-group">
            <label>Tu Nombre</label>
            <input
              type="text"
              placeholder="Joel Ramírez"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Tu correo de acceso (Admin)</label>
            <input
              type="email"
              placeholder={fullEmail || "admin@tacosjoel.com"}
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
            />
            {!ownerEmail && fullEmail && (
              <p style={{ marginTop: "6px", marginBottom: 0, fontSize: "13px", color: "var(--text-muted)" }}>
                Se usará: <strong>{fullEmail}</strong>
              </p>
            )}
          </div>

          <div className="form-group">
            <label>Contraseña</label>
            <input type="password" placeholder="Mínimo 6 caracteres" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          {error && (
            <div style={{ background: "rgba(239,68,68,0.08)", borderRadius: "12px", padding: "12px 16px", marginBottom: "16px" }}>
              <p style={{ color: "var(--danger-color)", margin: 0, fontWeight: 600, fontSize: "13px" }}>⚠️ {error}</p>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Registrando..." : "Crear Restaurante"}
          </button>
        </form>

        <p className="text-center mt-4">
          ¿Ya tienes cuenta?{" "}
          <span style={{ color: "var(--primary-color)", fontWeight: 700, cursor: "pointer" }} onClick={() => navigate("/")}>
            Inicia sesión
          </span>
        </p>
      </div>
    </div>
  )
}
