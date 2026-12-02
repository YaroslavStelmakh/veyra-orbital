import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ReservationForm } from "@/features/reservation/components/reservation-form";
import { isCabinId } from "@/shared/config/mission-catalog";
import { Brand } from "@/shared/ui/brand";
import "@/features/reservation/reservation.css";

export const metadata: Metadata = { title: "Reserve a seat" };

export default async function ReservePage({ searchParams }: PageProps<"/reserve">) {
  const { cabin } = await searchParams;

  return (
    <>
      <header className="reserve-header">
        <div className="shell flex items-center justify-between gap-4">
          <Brand />
          <Link className="text-link" href="/"><ArrowLeft size={16} aria-hidden="true" /> Back to Veyra</Link>
        </div>
      </header>
      <ReservationForm initialCabin={isCabinId(cabin) ? cabin : undefined} />
    </>
  );
}
