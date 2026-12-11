"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import TicketsApp from "@/components/ops/tickets/TicketsApp"

type OpsEmployee = { id: string; name: string; role: string; phone_number?: string }

export default function InternalFeedbackPage() {
  const router = useRouter()
  const [employee, setEmployee] = useState<OpsEmployee | null>(null)

  useEffect(() => {
    const raw = sessionStorage.getItem("ops_employee")
    if (!raw) {
      router.replace("/ops/login")
      return
    }
    try {
      setEmployee(JSON.parse(raw) as OpsEmployee)
    } catch {
      router.replace("/ops/login")
    }
  }, [router])

  if (!employee) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-background font-body-md">
        <span className="material-symbols-outlined animate-spin text-4xl text-primary">sync</span>
      </div>
    )
  }

  return <TicketsApp employee={employee} />
}
