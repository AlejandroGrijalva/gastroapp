import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import { updateUserPassword } from "../api/authService"

export default function ChangePasswordModal() {
  const { user, markPasswordChanged } = useAuth()
  const [newPassword, setNewPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (newPassword.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.")
      return
    }
    if (newPassword !== confirm) {
      setError("Las contraseñas no coinciden.")
      return
    }
    try {
      setLoading(true)
      if (user) await updateUserPassword(user.id, newPassword)
      markPasswordChanged()
    } catch {
      setError("Error al actualizar la contraseña.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="text-center mb-4">
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🔑</div>
          <h3 style={{ fontSize: "22px", marginBottom: "8px" }}>Cambiar Contraseña</h3>
          <p>Es tu primer acceso. Crea una contraseña personal segura.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nueva Contraseña</label>
            <input
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Confirmar Contraseña</label>
            <input
              type="password"
              placeholder="••••••••"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </div>
          {error && <p style={{ color: "#EF4444", fontSize: "14px", marginBottom: "12px", fontWeight: 600 }}>{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Guardando..." : "Guardar Contraseña"}
          </button>
        </form>
      </div>
    </div>
  )
}
