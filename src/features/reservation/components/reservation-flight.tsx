import Image from "next/image";
import { STATION_IMAGE } from "@/shared/config/media";

export function ReservationFlight({ step, complete }: { step: number; complete: boolean }) {
  return (
    <div className="reserve-visual" data-flight-stage={complete ? "complete" : step}>
      <Image src={STATION_IMAGE} alt="" fill quality={85} sizes="(max-width: 799px) 100vw, (max-width: 1400px) 39vw, 540px" />
      <div className="reserve-orbit" aria-hidden="true">
        <span className="reserve-orbit-track" />
        <span className="reserve-orbit-marker" />
      </div>
      <div className="reserve-intro">
        <p className="eyebrow">2031 departures</p>
        <h1 className="display-heading">Reserve <em>a seat.</em></h1>
        <p>Request a place on a seven-day mission to Veyra Orbital.</p>
      </div>
    </div>
  );
}
