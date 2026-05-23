import { useState } from "react"
import { ChevronDown } from "lucide-react"

interface Option {
  value: string
  label: string
  emoji?: string
}

interface CustomSelectProps {
  options: Option[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export default function CustomSelect({ options, value, onChange, placeholder }: CustomSelectProps) {
  const [open, setOpen] = useState(false)

  const selected = options.find((o) => o.value === value)

  return (
    <div style={{ position: "relative" }}>
      <div
        onClick={() => setOpen(!open)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px",
          backgroundColor: "#F8F8F8",
          borderRadius: "12px",
          cursor: "pointer",
          border: open ? "2px solid var(--primary-color)" : "2px solid transparent",
          transition: "border 0.2s",
          userSelect: "none",
        }}
      >
        <span style={{ fontWeight: 600, color: selected ? "var(--text-main)" : "var(--text-muted)" }}>
          {selected ? (
            <>
              {selected.emoji && <span style={{ marginRight: "8px" }}>{selected.emoji}</span>}
              {selected.label}
            </>
          ) : (
            placeholder ?? "Selecciona..."
          )}
        </span>
        <ChevronDown
          size={20}
          style={{
            color: "var(--text-muted)",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s",
          }}
        />
      </div>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            backgroundColor: "white",
            borderRadius: "12px",
            boxShadow: "0 12px 40px rgba(0,0,0,0.15)",
            zIndex: 200,
            marginTop: "6px",
            overflow: "hidden",
          }}
        >
          {options.map((opt) => (
            <div
              key={opt.value}
              onClick={() => {
                onChange(opt.value)
                setOpen(false)
              }}
              style={{
                padding: "16px",
                cursor: "pointer",
                backgroundColor: opt.value === value ? "rgba(0,143,226,0.08)" : "transparent",
                color: opt.value === value ? "var(--primary-color)" : "var(--text-main)",
                fontWeight: opt.value === value ? 700 : 500,
                transition: "background 0.15s",
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              {opt.emoji && <span style={{ fontSize: "20px" }}>{opt.emoji}</span>}
              {opt.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
