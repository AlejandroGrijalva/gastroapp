import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Eye, EyeOff } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import api from "../api/api"
import type { AuthUser, Restaurant } from "../types"

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const response = await api.post("/login", {
        email,
        password,
      })

      const { user, restaurant, token } = response.data
      login(user, restaurant, token)

      if (user.role === "admin") navigate("/dashboard")
      else if (user.role === "waiter") navigate("/waiter/tables")
      else navigate("/kitchen")
    } catch (err: any) {
      if (err.response?.status === 401) {
        setError("Correo o contraseña incorrectos.")
      } else {
        setError("Error del servidor. Intenta nuevamente.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      {/* Hero section */}
      <div className="login-hero">
        <div className="login-hero-emoji">🍽️</div>
        <h1>GastroApp</h1>
        <p>Gestión inteligente para tu restaurante</p>
      </div>

      {/* Form panel */}
      <div className="login-form-panel">
        <h2 style={{ marginBottom: "6px" }}>Bienvenido de vuelta</h2>
        <p style={{ marginBottom: "24px" }}>Ingresa tus credenciales para continuar</p>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Correo Electrónico</label>
            <input
              type="email"
              placeholder="admin@tacosjoel.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ position: "relative" }}>
            <label>Contraseña</label>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ paddingRight: "52px" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="icon-btn"
              style={{ position: "absolute", right: "12px", bottom: "8px" }}
            >
              {showPassword ? <EyeOff size={20} color="var(--text-muted)" /> : <Eye size={20} color="var(--text-muted)" />}
            </button>
          </div>

          {error && (
            <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "12px", padding: "12px 16px", marginBottom: "16px" }}>
              <p style={{ color: "var(--danger-color)", margin: 0, fontWeight: 600, fontSize: "14px" }}>⚠️ {error}</p>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Verificando..." : "Iniciar Sesión"}
          </button>
        </form>

        <p className="text-center mt-4">
          ¿Eres dueño?{" "}
          <span
            style={{ color: "var(--primary-color)", fontWeight: 700, cursor: "pointer" }}
            onClick={() => navigate("/register")}
          >
            Registra tu restaurante
          </span>
        </p>
      </div>
    </div>
  )
}
