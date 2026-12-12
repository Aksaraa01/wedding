import { NextResponse } from "next/server"
import { supabaseAdmin } from "@/lib/supabase"
import { PACKAGE_CODES, priceParts } from "@/lib/packages"
import { getPriceBook } from "@/lib/priceBook"
import { normalizeGaleriConfig, getGaleriTiers } from "@/lib/gallery"
import { sanitizeAddonsForPackage } from "@/lib/packageRules"
import { getSelections } from "@/lib/featureGates"
import { computeGaleriDelta } from "@/lib/galeriDelta"
import { requireProfileAccess } from "@/lib/requireProfileAccess"
import { normalizeVoucherCode } from "@/lib/voucherInput"
import { voucherErrorMessage } from "@/lib/voucherErrors"
import {
  calcVoucherTotals,
  parseVoucherTerms,
  voucherTermsFromRow,
  type VoucherTerms,
} from "@/lib/voucherDiscount"

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ profile_id: string }> }
) {
  try {
    const { profile_id } = await params
    const unauthorized = await requireProfileAccess(req, profile_id)
    if (unauthorized) return unauthorized
    const body = await req.json()
    const { package_type, wa_blast_tier, express_service, undangan_fisik } = body

    if (package_type && !PACKAGE_CODES.includes(package_type)) {
      return NextResponse.json({ error: "Paket tidak valid" }, { status: 400 })
    }

    const { data: existing } = await supabaseAdmin
      .from("wedding_profiles")
      .select("payment_status, package_type, wa_blast_tier, express_service, undangan_fisik, voucher_code, voucher_discount, total_project_cost, galeri_addon, galeri_photos_per_guest, galeri_guest_count, galeri_tier, galeri_price, galeri_topup_photos_per_guest, galeri_topup_guest_count, additional_tier, additional_cost, additional_payment_status, galeri_prev_photos, galeri_prev_guests, galeri_prev_tier, galeri_prev_price")
      .eq("id", profile_id)
      .single()

    const { data: activeRedemption } = await supabaseAdmin
      .from("voucher_redemptions")
      .select("voucher_id, amount_applied, terms_snapshot, frozen_at, vouchers (code, discount_type, amount, percent, max_discount, include_wa_blast, include_express, include_galeri, package_eligibility)")
      .eq("wedding_profile_id", profile_id)
      .eq("status", "active")
      .maybeSingle()

    const redemptionVoucher = activeRedemption
      ? (Array.isArray(activeRedemption.vouchers) ? activeRedemption.vouchers[0] : activeRedemption.vouchers)
      : null
    const redemptionTerms =
      parseVoucherTerms(activeRedemption?.terms_snapshot) ??
      (redemptionVoucher ? voucherTermsFromRow(redemptionVoucher) : null)
    const voucherFrozen = !!activeRedemption?.frozen_at

    // Galeri slider config: object to set/replace, null to remove, undefined
    // to keep. Tier + price recomputed server-side.
    let galeri: Awaited<ReturnType<typeof normalizeGaleriConfig>> = null
    let galeriTouched = false
    if (body?.galeri !== undefined) {
      galeriTouched = true
      try {
        galeri = await normalizeGaleriConfig(body.galeri)
      } catch (err: unknown) {
        return NextResponse.json({ error: err instanceof Error ? err.message : "Konfigurasi galeri tidak valid" }, { status: 400 })
      }
    }

    if (existing && existing.payment_status !== "UNPAID") {
      const changed =
        (package_type && package_type !== existing.package_type) ||
        (wa_blast_tier ?? 0) !== (existing.wa_blast_tier ?? 0) ||
        !!express_service !== !!existing.express_service ||
        !!undangan_fisik !== !!existing.undangan_fisik ||
        (galeriTouched && (galeri?.price ?? 0) !== (existing.galeri_price || 0))
      if (changed) {
        // Paid galeri top-up (undangan add-on, gt, or dgb incremental) is
        // staged as a delta instead of hard 403. Single-record replace:
        // new tier becomes the staged topup; existing tier stays as base
        // until Ops marks the delta PAID.
        const packageChanging = !!(package_type && package_type !== existing.package_type)
        const waChanging = (wa_blast_tier ?? 0) !== (existing.wa_blast_tier ?? 0)
        const expressChanging = !!express_service !== !!existing.express_service
        const fisikChanging = !!undangan_fisik !== !!existing.undangan_fisik
        const isGaleriOnlyDelta =
          !packageChanging && !waChanging && !expressChanging && !fisikChanging &&
          galeriTouched && galeri !== null && (galeri?.price ?? 0) > 0 &&
          ((existing.galeri_addon && (galeri?.price !== (existing.galeri_price || 0))) ||
            (existing.package_type === "gt" && galeri !== null) ||
            ((existing.package_type || "").startsWith("dgb_") && galeri !== null))
        if (isGaleriOnlyDelta) {
          try {
            const book = await getPriceBook()
            const tierRows = await getGaleriTiers()
            const voucherDiscount = existing.voucher_discount || 0
            const effPackageForDelta = package_type || existing.package_type || "signature"
            const stored = existing.galeri_addon
              ? { photos: existing.galeri_photos_per_guest || 0, guests: existing.galeri_guest_count || 0 }
              : null
            const next = galeri ? { photos: galeri.photos_per_guest, guests: galeri.guest_count } : null
            const deltaInfo = computeGaleriDelta(tierRows, {
              book,
              basePackage: effPackageForDelta,
              waTier: existing.wa_blast_tier ?? 0,
              express: !!existing.express_service,
              voucherDiscount,
              stored,
              next,
            })
            const delta = deltaInfo.delta
            // Stage delta. Snapshot `prev` from the CURRENT effective values
            // (the main galeri_* columns are only ever written by a paid
            // delta), so revert always walks back exactly one step. Re-editing
            // a still-UNPAID delta keeps prev identical (idempotent).
            const stageUpdate: Record<string, unknown> = {
              galeri_topup_photos_per_guest: galeri!.photos_per_guest,
              galeri_topup_guest_count: galeri!.guest_count,
              additional_tier: deltaInfo.newTier,
              additional_cost: delta,
              additional_payment_status: "UNPAID" as const,
              galeri_prev_photos: existing.galeri_photos_per_guest ?? null,
              galeri_prev_guests: existing.galeri_guest_count ?? null,
              galeri_prev_tier: existing.galeri_tier ?? null,
              galeri_prev_price: existing.galeri_price || 0,
            }
            await supabaseAdmin.from("wedding_profiles").update(stageUpdate as never).eq("id", profile_id)
            const { data: stagedQueues } = await supabaseAdmin
              .from("ops_queue")
              .select("id")
              .eq("wedding_profile_id", profile_id)
              .order("created_at", { ascending: true })
              .limit(1)
            const stagedQueue = stagedQueues?.[0]
            if (stagedQueue?.id) {
              await supabaseAdmin.from("ops_queue_status_log").insert({
                ops_queue_id: stagedQueue.id,
                kind: "galeri_topup",
                details: `selisih distage ${delta} → tier ${deltaInfo.newTier || "-"}`,
                changed_by_employee_id: null,
              } as never)
            }
            return NextResponse.json({
              success: true,
              requires_deltapay: true,
              delta,
              newTotal: deltaInfo.newTotal,
              storedTotal: deltaInfo.storedTotal,
              newTier: deltaInfo.newTier,
              storedTier: deltaInfo.storedTier,
            })
          } catch (e) {
            return NextResponse.json({ error: (e as Error).message || "Gagal menghitung selisih" }, { status: 400 })
          }
        }
        return NextResponse.json({ error: "Perubahan paket/add-on setelah pembayaran hubungi konsultan" }, { status: 403 })
      }
    }

    // Effective package/add-ons fall back to stored values so voucher-only
    // calls (swap/release without package fields) never reset the package —
    // and validation always runs against the real package.
    const effPackage = package_type || existing?.package_type || "signature"
    const effFisik = undangan_fisik ?? existing?.undangan_fisik ?? false
    const storedGaleri = existing?.galeri_addon
      ? {
          photos_per_guest: existing.galeri_photos_per_guest,
          guest_count: existing.galeri_guest_count,
          tier: existing.galeri_tier,
          price: existing.galeri_price || 0,
          event_cap: 0,
        }
      : null
    // Effective package: explicit wins, else stored (single gt code — no
    // band derivation; slider tiers price it).
    // Carryover rules: a package change drops add-ons the new package can't
    // carry (WA tier on a base without wa_blast, slider config on DGB/GT)
    // instead of leaving stale values with no UI to remove them.
    const eff = await sanitizeAddonsForPackage(
      effPackage,
      {
        waBlastTier: wa_blast_tier,
        expressService: express_service === undefined ? undefined : express_service === true,
        galeri: galeriTouched ? galeri : undefined,
      },
      {
        waBlastTier: existing?.wa_blast_tier ?? 0,
        expressService: !!existing?.express_service,
        galeri: storedGaleri,
      }
    )
    const effTier = eff.waBlastTier
    const effExpress = eff.expressService
    const effGaleri = eff.galeri
    const effGaleriPrice = effGaleri?.price || 0

    const book = await getPriceBook()
    if (book.base[effPackage] === undefined) {
      return NextResponse.json({ error: "Harga paket belum dikonfigurasi" }, { status: 500 })
    }
    const parts = priceParts(book, effPackage, effTier, !!effExpress, effGaleriPrice)

    // Retroactive voucher apply (edit mode, one voucher per couple): validate +
    // atomic consume BEFORE recomputing the total. Paid couples are blocked
    // from total-changing edits above; locked voucher chips never send a code.
    let voucherDiscount = existing?.voucher_discount || 0
    let voucherCode: string | null = existing?.voucher_code || null
    let voucherTerms: VoucherTerms | null = redemptionTerms
    let frozen = voucherFrozen
    let newVoucherCode: string | null = null
    if (typeof body?.voucher_code === "string" && body.voucher_code !== "") {
      const parsedCode = normalizeVoucherCode(body.voucher_code)
      if (!parsedCode.ok) return NextResponse.json({ error: parsedCode.error }, { status: 400 })
      newVoucherCode = parsedCode.value
    }
    if (newVoucherCode && existing && existing.payment_status !== "UNPAID") {
      return NextResponse.json({ error: "Voucher tidak dapat ditambahkan setelah pembayaran. Hubungi konsultan." }, { status: 403 })
    }
    // Release flow (lepas voucher, UNPAID only): frees the code back to the
    // pool and clears the discount.
    if (body?.release_voucher === true && !newVoucherCode) {
      if (!voucherCode) {
        return NextResponse.json({ error: "Couple ini tidak memakai voucher." }, { status: 400 })
      }
      if (existing && existing.payment_status !== "UNPAID") {
        return NextResponse.json({ error: "Voucher tidak dapat dilepas setelah pembayaran. Hubungi konsultan." }, { status: 403 })
      }
      const { error: releaseError } = await supabaseAdmin.rpc("release_voucher", {
        p_profile_id: profile_id,
        p_employee_id: null,
      })
      if (releaseError) {
        const key = (releaseError.message || "").trim()
        // Legacy profile with a code but no active redemption row: fall through
        // and clear the profile fields instead of failing the release.
        if (key !== "not_found") {
          return NextResponse.json({ error: voucherErrorMessage(key) }, { status: 400 })
        }
      }
      voucherDiscount = 0
      voucherCode = null
      voucherTerms = null
      frozen = false
    }
    if (newVoucherCode) {
      const rpcArgs = {
        p_code: newVoucherCode,
        p_profile_id: profile_id,
        p_base: parts.base,
        p_wa_price: parts.waBlast,
        p_express_price: parts.express,
        p_galeri_price: parts.galeri,
        p_employee_id: null,
      }
      if (voucherCode) {
        // Swap flow (ganti kode): only with explicit replace intent, UNPAID only.
        if (body?.replace_voucher !== true) {
          return NextResponse.json({ error: "Voucher sudah digunakan dan tidak dapat diganti." }, { status: 400 })
        }
        if (voucherCode === newVoucherCode) {
          return NextResponse.json({ error: "Kode sama dengan voucher yang sudah dipakai." }, { status: 400 })
        }
        const { data: swapped, error: swapError } = await supabaseAdmin.rpc("swap_voucher", rpcArgs)
        if (swapError) {
          const key = (swapError.message || "").trim()
          return NextResponse.json({ error: voucherErrorMessage(key) }, { status: 400 })
        }
        const srow = Array.isArray(swapped) ? swapped[0] : swapped
        voucherDiscount = Math.max(0, Math.floor(Number(srow?.out_discount) || 0))
        voucherTerms = parseVoucherTerms(srow?.out_terms) ?? voucherTerms
        voucherCode = newVoucherCode
        frozen = false
      } else {
        const { data: redeemed, error: redeemError } = await supabaseAdmin.rpc("redeem_voucher", rpcArgs)
        if (redeemError) {
          const key = (redeemError.message || "").trim()
          return NextResponse.json({ error: voucherErrorMessage(key) }, { status: 400 })
        }
        const row = Array.isArray(redeemed) ? redeemed[0] : redeemed
        voucherDiscount = Math.max(0, Math.floor(Number(row?.out_discount) || 0))
        voucherTerms = parseVoucherTerms(row?.out_terms) ?? voucherTerms
        voucherCode = newVoucherCode
        frozen = false
      }
    }

    // Percent vouchers recalculate live while UNPAID; fixed amounts and frozen
    // redemptions keep their stored value.
    const totals = calcVoucherTotals({
      terms: voucherTerms,
      storedDiscount: voucherDiscount,
      frozen,
      packageType: effPackage,
      parts,
    })
    voucherDiscount = totals.discount
    const total = totals.total

    // Galeri columns are written whenever the effective config differs from
    // stored — a package change can clear carried values even when the
    // galeri payload itself was untouched.
    const storedGaleriKey = existing?.galeri_addon
      ? `1:${existing.galeri_photos_per_guest}:${existing.galeri_guest_count}:${existing.galeri_tier}:${existing.galeri_price || 0}`
      : "0"
    const effGaleriKey = effGaleri
      ? `1:${effGaleri.photos_per_guest}:${effGaleri.guest_count}:${effGaleri.tier}:${effGaleriPrice}`
      : "0"
    const galeriChanged = galeriTouched || storedGaleriKey !== effGaleriKey

    const { error: updateError } = await supabaseAdmin
      .from("wedding_profiles")
      .update({
        package_type: effPackage,
        wa_blast_tier: effTier,
        express_service: !!effExpress,
        undangan_fisik: !!effFisik,
        total_project_cost: total,
        voucher_code: voucherCode,
        voucher_discount: voucherDiscount,
        ...(galeriChanged
          ? {
              galeri_addon: !!effGaleri,
              galeri_photos_per_guest: effGaleri?.photos_per_guest || null,
              galeri_guest_count: effGaleri?.guest_count || null,
              galeri_tier: effGaleri?.tier || null,
              galeri_price: effGaleriPrice,
            }
          : {}),
      })
      .eq("id", profile_id)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    // Sync feature_actions to match the new package — only when package or
    // add-ons were actually sent (voucher-only calls must not rebuild
    // features or reset the queue status).
    const touchedPackage =
      package_type !== undefined ||
      wa_blast_tier !== undefined ||
      express_service !== undefined ||
      undangan_fisik !== undefined ||
      galeriChanged
    // Sync feature_actions to match the new package
    const selections = await getSelections(effPackage, !!effFisik, !!effGaleri)
    const enabledFeatures = Object.entries(selections)
      .filter(([, v]) => v)
      .map(([key]) => key)

    const { data: queueRows } = await supabaseAdmin
      .from("ops_queue")
      .select("id, status")
      .eq("wedding_profile_id", profile_id)
      .order("created_at", { ascending: true })
      .limit(1)
    const queueData = queueRows?.[0]

    if (queueData && touchedPackage) {
      // Real value change only: re-saving identical package/add-ons must
      // not rebuild features or drag the queue back. Presence of fields in
      // the payload (!== change) previously reset a FULLY_PAID project to
      // Belum Bayar while the dashboard still showed FULLY PAID.
      const packageReallyChanged =
        effPackage !== (existing?.package_type || "signature") ||
        (effTier ?? 0) !== (existing?.wa_blast_tier ?? 0) ||
        !!effExpress !== !!existing?.express_service ||
        !!effFisik !== !!existing?.undangan_fisik ||
        storedGaleriKey !== effGaleriKey
      if (!packageReallyChanged) {
        return NextResponse.json({ success: true })
      }
      await supabaseAdmin
        .from("feature_actions")
        .delete()
        .eq("ops_queue_id", queueData.id)

      if (enabledFeatures.length > 0) {
        const featureRows = enabledFeatures.map((key) => ({
          ops_queue_id: queueData.id,
          wedding_profile_id: profile_id,
          feature_key: key,
          status: "butuh_tindakan",
        }))
        await supabaseAdmin.from("feature_actions").insert(featureRows)
      }

      // Reset queue status to belum_bayar so OPS knows there's new work.
      // Logged so the reset doesn't create a silent gap in Riwayat.
      // UNPAID-only: a paid project keeps its pipeline stage (post-payment
      // package changes are 403-blocked above, so reaching here paid with a
      // real change must never corrupt the payment state).
      if (
        queueData.status !== "belum_bayar" &&
        (existing?.payment_status || "UNPAID") === "UNPAID"
      ) {
        await supabaseAdmin
          .from("ops_queue")
          .update({ status: "belum_bayar" })
          .eq("id", queueData.id)
        await supabaseAdmin.from("ops_queue_status_log").insert({
          ops_queue_id: queueData.id,
          kind: "status",
          previous_status: queueData.status,
          new_status: "belum_bayar",
          details: "Reset otomatis: couple ganti paket",
        })
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
