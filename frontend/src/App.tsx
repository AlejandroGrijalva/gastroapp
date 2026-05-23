import { Routes, Route, useNavigate, useLocation, Navigate } from "react-router-dom"
import { Home, Users, BookOpen, ClipboardList, ChefHat, LogOut } from "lucide-react"
import { useAuth } from "./context/AuthContext"
import ChangePasswordModal from "./components/ChangePasswordModal"

// Pages
import Login from "./pages/Login"
import Register from "./pages/Register"
import AdminDashboard from "./pages/AdminDashboard"
import StaffManagement from "./pages/StaffManagement"
import MenuManagement from "./pages/MenuManagement"
import WaiterTables from "./pages/WaiterTables"
import WaiterOrder from "./pages/WaiterOrder"
import KitchenOrders from "./pages/KitchenOrders"
import CustomerQR from "./pages/CustomerQR"
import Sales from "./pages/Sales"

// ─── Protected Route wrapper ──────────────────────────────────────────────
function Protected({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />
  return <>{children}</>
}

// ─── Bottom Navigation ────────────────────────────────────────────────────
function BottomNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  // Don't show on public pages
  if (!user || pathname === "/" || pathname === "/register" || pathname.startsWith("/customer")) return null

  const handleLogout = () => {
    logout()
    navigate("/")
  }

  // ── Waiter nav ──
  if (user.role === "waiter") {
    return (
      <div className="bottom-nav-wrap">
        <div className={`nav-item ${pathname.includes("/waiter/tables") ? "active" : ""}`} onClick={() => navigate("/waiter/tables")}>
          <Home size={22} />
          <span>Inicio</span>
        </div>
        <div className="nav-item" onClick={handleLogout}>
          <LogOut size={22} />
          <span>Salir</span>
        </div>
      </div>
    )
  }

  // ── Kitchen nav ──
  if (user.role === "kitchen") {
    return (
      <div className="bottom-nav-wrap">
        <div className={`nav-item ${pathname === "/kitchen" ? "active" : ""}`} onClick={() => navigate("/kitchen")}>
          <ChefHat size={22} />
          <span>Órdenes</span>
        </div>
        <div className="nav-item" onClick={handleLogout}>
          <LogOut size={22} />
          <span>Salir</span>
        </div>
      </div>
    )
  }

  // ── Admin nav ──
  return (
    <div className="bottom-nav-wrap">
      <div className={`nav-item ${pathname === "/dashboard" ? "active" : ""}`} onClick={() => navigate("/dashboard")}>
        <Home size={22} />
        <span>Inicio</span>
      </div>
      <div className={`nav-item ${pathname === "/staff" ? "active" : ""}`} onClick={() => navigate("/staff")}>
        <Users size={22} />
        <span>Personal</span>
      </div>
      <div className={`nav-item ${pathname === "/menu" ? "active" : ""}`} onClick={() => navigate("/menu")}>
        <BookOpen size={22} />
        <span>Menú</span>
      </div>
      <div className={`nav-item ${pathname === "/sales" ? "active" : ""}`} onClick={() => navigate("/sales")}>
        <ClipboardList size={22} />
        <span>Cortes</span>
      </div>
      <div className="nav-item" onClick={handleLogout}>
        <LogOut size={22} />
        <span>Salir</span>
      </div>
    </div>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────
export default function App() {
  const { user, needsPasswordChange } = useAuth()

  return (
    <div className="app-container">
      {/* Password change modal for staff on first login */}
      {user && needsPasswordChange && user.role !== "admin" && <ChangePasswordModal />}

      <Routes>
        {/* Public */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/customer/:sessionId" element={<CustomerQR />} />

        {/* Admin */}
        <Route path="/dashboard" element={<Protected allowedRoles={["admin"]}><AdminDashboard /></Protected>} />
        <Route path="/staff" element={<Protected allowedRoles={["admin"]}><StaffManagement /></Protected>} />
        <Route path="/menu" element={<Protected allowedRoles={["admin"]}><MenuManagement /></Protected>} />
        <Route path="/sales" element={<Protected allowedRoles={["admin"]}><Sales /></Protected>} />

        {/* Waiter */}
        <Route path="/waiter/tables" element={<Protected allowedRoles={["waiter"]}><WaiterTables /></Protected>} />
        <Route path="/waiter/order/:tableId" element={<Protected allowedRoles={["waiter"]}><WaiterOrder /></Protected>} />

        {/* Kitchen */}
        <Route path="/kitchen" element={<Protected allowedRoles={["kitchen"]}><KitchenOrders /></Protected>} />
      </Routes>

      <BottomNav />
    </div>
  )
}
