import { NextResponse } from "next/server"
import * as XLSX from "xlsx"
import { requireWoMember } from "@/lib/woAuth"
import { loadProjectReport, reportFiltersFromRequest } from "@/lib/woProjectReport"
import { formatReportDate } from "@/lib/projectReport"

export const dynamic = "force-dynamic"

const HEADER = [
  "Daftar Proyek",
  "Tanggal Proyek",
  "Status Proyek",
  "Paket",
  "Total Amount",
  "Jumlah Bayar",
  "Sisa Bayar",
  "Tanggal Pernikahan",
]

const AMOUNT_COLUMNS = ["E", "F", "G"] as const

export async function GET(req: Request) {
  const guard = await requireWoMember(req)
  if (!guard.ok) return guard.res

  try {
    const filters = reportFiltersFromRequest(req)
    const { rows: loaded, summary } = await loadProjectReport(guard.member.organization_id, filters)
    const rows = loaded.slice(0, 5000)
    const truncated = loaded.length > rows.length

    const body = rows.map((row) => [
      row.couple,
      formatReportDate(row.project_date),
      `${row.stage_label} (${row.progress}%)`,
      row.package_name,
      row.total_amount,
      row.paid_amount,
      row.remaining_amount,
      formatReportDate(row.wedding_date),
    ])
    const totalRow = ["TOTAL", "", "", "", summary.total, summary.paid, summary.remaining, ""]
    const noteRow = truncated ? ["Data dipotong pada 5000 baris pertama. Persempit rentang tanggal untuk file lengkap."] : []

    const sheet = XLSX.utils.aoa_to_sheet([HEADER, ...body, [], totalRow, ...(noteRow.length ? [noteRow] : [])])
    sheet["!cols"] = [
      { wch: 30 },
      { wch: 15 },
      { wch: 26 },
      { wch: 26 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 18 },
    ]
    sheet["!autofilter"] = { ref: `A1:H${rows.length + 1}` }

    for (let i = 0; i < rows.length; i += 1) {
      for (const column of AMOUNT_COLUMNS) {
        const cell = sheet[`${column}${i + 2}`]
        if (cell) cell.z = "#,##0"
      }
    }
    const totalIndex = rows.length + 3
    for (const column of AMOUNT_COLUMNS) {
      const cell = sheet[`${column}${totalIndex}`]
      if (cell) cell.z = "#,##0"
    }

    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, sheet, "Rekap Proyek")
    const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer

    const slug = String(guard.member.organization.slug || "organizer").replace(/[^a-z0-9-]/gi, "-")
    const period = [filters.from, filters.to].filter(Boolean).join("_")
    const filename = `rekap-proyek-${slug}${period ? `-${period}` : ""}.xlsx`

    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
        ...(truncated ? { "X-Export-Truncated": "1" } : {}),
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal membuat rekap proyek." },
      { status: 500 },
    )
  }
}
