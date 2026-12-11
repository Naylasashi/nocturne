import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, UserRound } from "lucide-react";
import { ProfileForm } from "@/components/settings/profile-form";
import { PageHeader } from "@/components/ui/page-header";
import { requireUser } from "@/lib/auth/session";
import { buttonClass, surface } from "@/lib/styles";
import { formatDate, initials } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pengaturan",
};

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Pengaturan Profil"
        title="Jaga jurnal ini tetap milikmu."
        description="Atur bagaimana NOCTURNE menyapamu, mata uang yang dipakai, dan gambar yang tampil di samping namamu."
      />

      <div className="grid gap-6 xl:grid-cols-[0.72fr_1.28fr]">
        <aside className="space-y-4">
          <section className={`${surface} p-5 sm:p-6`}>
            <div className="flex items-center gap-4">
              <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-steel/20 bg-panel text-lg font-semibold text-ink">
                {user.avatarUrl ? (
                  <Image
                    src={user.avatarUrl}
                    alt={user.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : (
                  initials(user.name)
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-2xl leading-tight text-ink">
                  {user.name}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 border-t border-steel/12 pt-4 text-[11px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Bergabung sejak</span>
                <span className="font-medium text-ink">
                  {formatDate(user.createdAt)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Mata uang</span>
                <span className="font-medium text-ink">
                  {user.preferredCurrency}
                </span>
              </div>
            </div>

            <Link
              href="/dashboard"
              className={buttonClass("secondary", "sm", "mt-5 w-full")}
            >
              Kembali ke beranda
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </aside>

        <div className="space-y-6">
          <ProfileForm user={user} />

          <section className={`${surface} p-5 sm:p-6`}>
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-panel text-steel">
                <UserRound className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-display text-xl text-ink">
                  Catatan tentang mengganti mata uang.
                </h2>
                <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                  Nominal disimpan sebagai nilai desimal, bukan dikonversi antar
                  mata uang. Mengganti mata uang pilihan mengubah cara angka
                  yang tersimpan ditampilkan dan diberi label; kurs tidak
                  diterapkan. Jika kamu berganti mata uang di tengah perjalanan,
                  perbarui anggaran dan nominal pengeluaran agar sesuai.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
