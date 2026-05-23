import { useState, useEffect } from "react"
import { UserPlus, Trash2 } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import { getStaff, createStaff, deleteStaff } from "../api/staffService"
import CustomSelect from "../components/CustomSelect"
import type { AuthUser } from "../types"

function toDomain(name: string) {
  return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "").replace(/[^a-z0-9]/g, "")
}

const roleOptions = [
  { value: "waiter", label: "Mesero", emoji: "💁" },
  { value: "kitchen", label: "Cocinero", emoji: "🍳" },
]

export default function StaffManagement() {
  const { user, restaurant } = useAuth()
  const [staffList, setStaffList] = useState<AuthUser[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  // Form state
  const [newName, setNewName] = useState("")
  const [newRole, setNewRole] = useState("waiter")
  const [newPassword, setNewPassword] = useState("")

  const restaurantDomain = restaurant?.domain ? restaurant.domain + ".com" : ""
  const suggestedEmail = newName ? `${toDomain(newName)}@${restaurantDomain}` : ""

  useEffect(() => {
    if (!user?.restaurant_id) return
    getStaff(user.restaurant_id)
      .then(setStaffList)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  const handleAdd = async () => {
    setError("")
    if (!newName || !newPassword) { setError("Nombre y contraseña son obligatorios."); return }
    setSaving(true)
    try {
      const created = await createStaff({
        restaurant_id: user!.restaurant_id,
        name: newName,
        email: suggestedEmail,
        password: newPassword,
        role: newRole as "waiter" | "kitchen",
      })
      setStaffList([...staffList, created])
      setShowAdd(false)
      setNewName("")
      setNewPassword("")
      setNewRole("waiter")
    } catch (err: any) {
      const msgs = err?.response?.data?.errors
      setError(msgs ? Object.values(msgs).flat().join(" ") : "Error al guardar.")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteStaff(id)
      setStaffList(staffList.filter((s) => s.id !== id))
    } catch {}
  }

  return (
    <div>
      <div className="header">
        <div>
          <h2>Personal</h2>
          <p>{staffList.length} trabajadores registrados</p>
        </div>
        <button className="header-btn" onClick={() => setShowAdd(!showAdd)}>
          <UserPlus size={20} />
        </button>
      </div>

      <div className="page-white">
        {showAdd && (
          <div className="card" style={{ border: "2px solid var(--primary-color)", marginBottom: "20px" }}>
            <h3>Nuevo Trabajador</h3>

            <div className="form-group">
              <label>Nombre</label>
              <input type="text" placeholder="Ej. Angela" value={newName} onChange={(e) => setNewName(e.target.value)} />
              {suggestedEmail && <p style={{ marginTop: "6px", marginBottom: 0, color: "var(--primary-color)", fontWeight: 600, fontSize: "13px" }}>📧 Correo: {suggestedEmail}</p>}
            </div>

            <div className="form-group">
              <label>Puesto</label>
              <CustomSelect options={roleOptions} value={newRole} onChange={setNewRole} />
            </div>

            <div className="form-group">
              <label>Contraseña temporal</label>
              <input type="password" placeholder="El trabajador la cambiará al ingresar" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </div>

            {error && <p style={{ color: "var(--danger-color)", fontSize: "13px", marginBottom: "12px", fontWeight: 600 }}>⚠️ {error}</p>}

            <div className="flex gap-3">
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>Cancelar</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleAdd} disabled={saving}>
                {saving ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-center">Cargando personal...</p>
        ) : staffList.length === 0 ? (
          <div className="text-center" style={{ padding: "40px 0" }}>
            <div style={{ fontSize: "48px" }}>👥</div>
            <p className="mt-4">Aún no hay trabajadores registrados.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {staffList.map((s) => (
              <div key={s.id} className="card flex items-center justify-between" style={{ marginBottom: 0 }}>
                <div className="flex items-center gap-3">
                  <div style={{ width: 46, height: 46, borderRadius: "50%", background: "var(--primary-light)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px", flexShrink: 0 }}>
                    {s.role === "kitchen" ? "🍳" : "💁"}
                  </div>
                  <div>
                    <h4 style={{ marginBottom: "4px" }}>{s.name}</h4>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${s.role === "waiter" ? "badge-blue" : "badge-green"}`}>
                        {s.role === "waiter" ? "Mesero" : "Cocinero"}
                      </span>
                    </div>
                    <p style={{ margin: "4px 0 0", fontSize: "12px" }}>{s.email}</p>
                  </div>
                </div>
                <button className="icon-btn" onClick={() => handleDelete(s.id)}>
                  <Trash2 size={20} color="var(--danger-color)" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
