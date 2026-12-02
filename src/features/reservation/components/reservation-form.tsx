"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { CabinId } from "@/shared/config/mission-catalog";
import { useReservationForm } from "../hooks/use-reservation-form";
import { CABIN_OPTIONS, FINAL_STEP, MISSION_OPTIONS, RESERVATION_STEPS } from "../model/steps";
import { ReservationConfirmation } from "./reservation-confirmation";
import { GuestFields, ReservationChoices } from "./reservation-fields";
import { ReservationFlight } from "./reservation-flight";

export function ReservationForm({ initialCabin }: { initialCabin?: CabinId }) {
  const {
    step, direction, milestone, selectedMission, selectedCabin, guest, errors, receipt, pending,
    heading, form, back, selectMission, selectCabin, updateGuest, submit,
  } = useReservationForm(initialCabin);

  return (
    <main id="main-content" className="reserve-main shell">
      <ReservationFlight step={step} complete={Boolean(receipt)} />
      {receipt ? (
        <ReservationConfirmation receipt={receipt} cabin={selectedCabin?.name} mission={selectedMission?.label} heading={heading} />
      ) : (
        <section className="reserve-panel" aria-labelledby="reserve-heading">
          <ol className="reserve-progress" aria-label="Reservation progress">
            {RESERVATION_STEPS.map(({ id, label }, index) => (
              <li key={id} aria-current={step === index ? "step" : undefined} data-completed={index < step}>
                <span className="progress-track" aria-hidden="true">
                  <span className="progress-node">{index < step && <Check size={12} />}</span>
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ol>
          <form ref={form} onSubmit={submit} noValidate>
            <div className="reserve-step" data-direction={direction} key={milestone.id}>
              <h2 id="reserve-heading" ref={heading} tabIndex={-1}>{milestone.title}</h2>
              {milestone.id === "mission" && (
                <ReservationChoices
                  name="mission" legend="Mission dates" options={MISSION_OPTIONS}
                  selected={selectedMission?.date} error={errors.selection} onSelect={selectMission}
                />
              )}
              {milestone.id === "cabin" && (
                <ReservationChoices
                  name="cabin" legend="Cabin tiers" options={CABIN_OPTIONS}
                  selected={selectedCabin?.id} error={errors.selection} onSelect={selectCabin}
                />
              )}
              {milestone.id === "guest" && <GuestFields guest={guest} errors={errors} onChange={updateGuest} />}
              {milestone.id === "confirm" && (
                <>
                  <dl className="reservation-summary">
                    <div><dt>Mission</dt><dd>{selectedMission?.range}</dd></div>
                    <div><dt>Cabin</dt><dd>{selectedCabin?.name}</dd></div>
                    <div><dt>Guest</dt><dd>{guest.fullName}</dd></div>
                    <div><dt>Email</dt><dd>{guest.email}</dd></div>
                  </dl>
                  <p className="reserve-note">Veyra Orbital is a fictional concept. Use sample contact details for this demo.</p>
                </>
              )}
            </div>
            {errors.submission && <p className="field-error submission-error" role="alert">{errors.submission}</p>}
            <div className="reserve-actions">
              {step > 0 && (
                <button type="button" className="button button-outline" onClick={back} disabled={pending}>
                  <ArrowLeft size={16} aria-hidden="true" /> Back
                </button>
              )}
              <button type="submit" className="button button-primary" disabled={pending}>
                {pending ? "Sending request…" : step === FINAL_STEP ? "Send request" : "Continue"}
                {pending ? <span className="reserve-spinner" aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
              </button>
            </div>
            <p className="sr-only" role="status">{pending ? "Sending your reservation request." : ""}</p>
          </form>
        </section>
      )}
    </main>
  );
}
