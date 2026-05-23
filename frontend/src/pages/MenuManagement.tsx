import { useState, useEffect } from "react"
import { Plus, Trash2, X, Pencil, Check } from "lucide-react"
import { useAuth } from "../context/AuthContext"
import {
  getCategories,
  createCategory,
  createDish,
  updateDish,
  deleteDish,
  addIngredient,
  deleteIngredient,
} from "../api/menuService"
import type { Category, Dish, Ingredient } from "../types"

const FOOD_EMOJIS = ["🍔", "🌮", "🍕", "🌯", "🍟", "🌭", "🍜", "🍝", "🥗", "🥩", "🍗", "🐔", "🦐", "🍣", "🍤", "🥪", "🍛", "🍲", "🥘", "🫕"]

export default function MenuManagement() {
  const { user } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  // Form: new dish
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState("")
  const [newPrice, setNewPrice] = useState("")
  const [newEmoji, setNewEmoji] = useState("🍔")
  const [newCatId, setNewCatId] = useState("")
  const [newCatName, setNewCatName] = useState("")
  const [ingredients, setIngredients] = useState<string[]>([""])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  // Edit state
  const [editDish, setEditDish] = useState<Dish | null>(null)
  const [editName, setEditName] = useState("")
  const [editPrice, setEditPrice] = useState("")

  useEffect(() => {
    if (!user?.restaurant_id) return
    getCategories(user.restaurant_id)
      .then(setCategories)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user])

  const handleSaveDish = async () => {
    setError("")
    if (!newName || !newPrice) { setError("Nombre y precio son obligatorios."); return }

    setSaving(true)
    try {
      let categoryId = newCatId

      // Create category on the fly if name was entered
      if (!categoryId && newCatName) {
        const cat = await createCategory(user!.restaurant_id, newCatName)
        categoryId = cat.id
      }
      if (!categoryId) { setError("Selecciona o crea una categoría."); setSaving(false); return }

      const dish = await createDish({
        category_id: categoryId,
        name: newName,
        description: newEmoji, // store emoji in description
        price: parseFloat(newPrice),
      })

      // Add ingredients
      for (const ing of ingredients.filter((i) => i.trim())) {
        await addIngredient({ dish_id: dish.id, name: ing.trim(), removable: true })
      }

      // Refresh
      const updated = await getCategories(user!.restaurant_id)
      setCategories(updated)
      setShowAdd(false)
      setNewName("")
      setNewPrice("")
      setNewEmoji("🍔")
      setIngredients([""])
      setNewCatId("")
      setNewCatName("")
    } catch {
      setError("Error al guardar el platillo.")
    } finally {
      setSaving(false)
    }
  }

  const handleUpdateDish = async (dish: Dish) => {
    try {
      await updateDish(dish.id, { name: editName, price: parseFloat(editPrice) })
      const updated = await getCategories(user!.restaurant_id)
      setCategories(updated)
      setEditDish(null)
    } catch {}
  }

  const handleDeleteDish = async (dishId: string) => {
    try {
      await deleteDish(dishId)
      const updated = await getCategories(user!.restaurant_id)
      setCategories(updated)
    } catch {}
  }

  const handleDeleteIngredient = async (ing: Ingredient, dish: Dish) => {
    try {
      await deleteIngredient(ing.id)
      const updated = await getCategories(user!.restaurant_id)
      setCategories(updated)
    } catch {}
  }

  const allDishes = categories.flatMap((c) => (c.dishes ?? []).map((d) => ({ ...d, categoryName: c.name })))

  return (
    <div>
      <div className="header">
        <div>
          <h2>Menú</h2>
          <p>{allDishes.length} platillos disponibles</p>
        </div>
        <button className="header-btn" onClick={() => setShowAdd(!showAdd)}>
          <Plus size={22} />
        </button>
      </div>

      <div className="page-white">
        {showAdd && (
          <div className="card" style={{ border: "2px solid var(--primary-color)", marginBottom: "20px" }}>
            <h3>Nuevo Platillo</h3>

            <div className="form-group">
              <label>Elige un Emoji</label>
              <div className="emoji-grid">
                {FOOD_EMOJIS.map((e) => (
                  <div key={e} className={`emoji-option ${newEmoji === e ? "selected" : ""}`} onClick={() => setNewEmoji(e)}>{e}</div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Nombre del Platillo</label>
              <input type="text" placeholder="Ej. Hamburguesa Sencilla" value={newName} onChange={(e) => setNewName(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Precio ($)</label>
              <input type="number" placeholder="85.00" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
            </div>

            <div className="form-group">
              <label>Categoría</label>
              {categories.length > 0 ? (
                <select value={newCatId} onChange={(e) => setNewCatId(e.target.value)}>
                  <option value="">— Selecciona o crea una —</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              ) : null}
              {!newCatId && (
                <input className="mt-2" type="text" placeholder="Nueva categoría (Ej. Hamburguesas)" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
              )}
            </div>

            <div className="form-group">
              <label>Ingredientes</label>
              <div className="flex flex-col gap-2">
                {ingredients.map((ing, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input type="text" placeholder={`Ingrediente ${idx + 1}`} value={ing} onChange={(e) => { const u = [...ingredients]; u[idx] = e.target.value; setIngredients(u) }} />
                    {ingredients.length > 1 && (
                      <button className="icon-btn" onClick={() => setIngredients(ingredients.filter((_, i) => i !== idx))}>
                        <X size={18} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button className="btn btn-ghost mt-2" style={{ padding: "10px", borderRadius: "12px", fontSize: "14px" }} onClick={() => setIngredients([...ingredients, ""])}>
                <Plus size={16} /> Agregar otro ingrediente
              </button>
            </div>

            {error && <p style={{ color: "var(--danger-color)", fontSize: "13px", marginBottom: "12px", fontWeight: 600 }}>⚠️ {error}</p>}
            <div className="flex gap-3">
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowAdd(false)}>Cancelar</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSaveDish} disabled={saving}>{saving ? "Guardando..." : "Guardar"}</button>
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-center">Cargando menú...</p>
        ) : allDishes.length === 0 ? (
          <div className="text-center" style={{ padding: "40px 0" }}>
            <div style={{ fontSize: "48px" }}>🍽️</div>
            <p className="mt-4">El menú está vacío. ¡Agrega tu primer platillo!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {allDishes.map((dish) => (
              <div key={dish.id} className="card" style={{ marginBottom: 0 }}>
                {editDish?.id === dish.id ? (
                  <>
                    <input value={editName} onChange={(e) => setEditName(e.target.value)} style={{ marginBottom: "10px" }} />
                    <input type="number" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} style={{ marginBottom: "12px" }} />
                    <div className="flex gap-2">
                      <button className="btn btn-outline" style={{ flex: 1, padding: "10px" }} onClick={() => setEditDish(null)}>Cancelar</button>
                      <button className="btn btn-primary" style={{ flex: 1, padding: "10px" }} onClick={() => handleUpdateDish(dish)}>
                        <Check size={16} /> Guardar
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3 items-center">
                        <span style={{ fontSize: "36px" }}>{dish.description ?? "🍔"}</span>
                        <div>
                          <h4 style={{ marginBottom: "2px" }}>{dish.name}</h4>
                          <p style={{ margin: 0, fontSize: "13px" }}>{(dish as any).categoryName}</p>
                          <span style={{ fontWeight: 800, color: "var(--primary-color)", fontSize: "16px" }}>${dish.price}</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button className="icon-btn" onClick={() => { setEditDish(dish); setEditName(dish.name); setEditPrice(String(dish.price)) }}>
                          <Pencil size={18} color="var(--primary-color)" />
                        </button>
                        <button className="icon-btn" onClick={() => handleDeleteDish(dish.id)}>
                          <Trash2 size={18} color="var(--danger-color)" />
                        </button>
                      </div>
                    </div>
                    {dish.ingredients && dish.ingredients.length > 0 && (
                      <div className="flex gap-2 mt-3" style={{ flexWrap: "wrap" }}>
                        {dish.ingredients.map((ing) => (
                          <span key={ing.id} className="badge badge-gray" style={{ gap: "4px" }}>
                            {ing.name}
                            <X size={12} style={{ cursor: "pointer" }} onClick={() => handleDeleteIngredient(ing, dish)} />
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
