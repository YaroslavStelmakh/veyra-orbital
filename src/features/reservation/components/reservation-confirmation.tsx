import type { Ref } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Rocket } from "lucide-react";
import type { ReservationReceipt } from "../model/reservation";

export function ReservationConfirmation({ receipt, cabin, mission, heading }: {
  receipt: ReservationReceipt;
  cabin?: string;
  mission?: string;
  heading: Ref<HTMLHeadingElement>;
}) {
  return (
    <section className="reserve-panel reserve-success" aria-labelledby="success-heading">
      <div className="launch-celebration" aria-hidden="true">
        <span className="success-icon"><Check size={24} /></span>
        <span className="launch-trail" />
        <span className="launch-rocket"><Rocket size={31} strokeWidth={1.35} /></span>
      </div>
      <h2 id="success-heading" ref={heading} tabIndex={-1}>Request received.</h2>
      <p>Your request for the {cabin} cabin on {mission} has been saved.</p>
      <div className="reserve-reference"><span>Request reference</span><strong>{receipt.reference}</strong></div>
      <p className="reserve-note">A request records your preference. No payment was taken and your seat is subject to confirmation.</p>
      <Link className="button button-outline" href="/"><ArrowLeft size={16} aria-hidden="true" /> Back to Veyra</Link>
    </section>
  );
}
