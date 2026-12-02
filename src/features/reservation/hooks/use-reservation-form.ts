import { useEffect, useRef, useState, type FormEvent } from "react";
import { CABINS, MISSIONS, type CabinId, type MissionDate } from "@/shared/config/mission-catalog";
import { submitReservation } from "../api/submit-reservation";
import { guestSchema, reservationSchema, type GuestDetails, type GuestField, type ReservationReceipt } from "../model/reservation";
import { FINAL_STEP, RESERVATION_STEPS, type ReservationErrors } from "../model/steps";

const RETRY_ERROR = "We couldn’t confirm your request. Try again in a moment. A retry won’t create a second request.";

type Navigation = { index: number; direction: "forward" | "backward" };

export function useReservationForm(initialCabin?: CabinId) {
  const [navigation, setNavigation] = useState<Navigation>({ index: 0, direction: "forward" });
  const [missionDate, setMissionDate] = useState<MissionDate>();
  const [cabinId, setCabinId] = useState(initialCabin);
  const [guest, setGuest] = useState<GuestDetails>({ fullName: "", email: "" });
  const [errors, setErrors] = useState<ReservationErrors>({});
  const [receipt, setReceipt] = useState<ReservationReceipt>();
  const [pending, setPending] = useState(false);
  const requestId = useRef<string | null>(null);
  const submitting = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const shouldFocusHeading = useRef(false);
  const { index: step, direction } = navigation;
  const milestone = RESERVATION_STEPS[step] ?? RESERVATION_STEPS[0];
  const selectedMission = MISSIONS.find(({ date }) => date === missionDate);
  const selectedCabin = CABINS.find(({ id }) => id === cabinId);

  useEffect(() => {
    if (!shouldFocusHeading.current) return;
    heading.current?.focus();
    shouldFocusHeading.current = false;
  }, [step, receipt]);

  function visit(nextStep: number) {
    shouldFocusHeading.current = true;
    setErrors({});
    setNavigation({ index: nextStep, direction: nextStep < step ? "backward" : "forward" });
  }

  function changeDetails(field: keyof ReservationErrors) {
    requestId.current = null;
    setErrors((previous) => ({ ...previous, [field]: undefined, submission: undefined }));
  }

  function selectMission(date: MissionDate) {
    setMissionDate(date);
    changeDetails("selection");
  }

  function selectCabin(cabin: CabinId) {
    setCabinId(cabin);
    changeDetails("selection");
  }

  function updateGuest(field: GuestField, value: string) {
    setGuest((previous) => ({ ...previous, [field]: value }));
    changeDetails(field);
  }

  function focusField(name: string) {
    form.current?.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.focus();
  }

  async function sendRequest() {
    requestId.current ??= window.crypto.randomUUID();
    const reservation = reservationSchema.safeParse({ requestId: requestId.current, missionDate, cabinId, ...guest });
    if (!reservation.success) {
      setErrors({ submission: "Check your mission, cabin and contact details before continuing." });
      return;
    }

    submitting.current = true;
    setPending(true);
    setErrors({});
    try {
      const result = await submitReservation(reservation.data);
      if (result === "conflict") {
        requestId.current = null;
        setErrors({ submission: "Your request couldn’t be submitted. Please try again." });
        return;
      }
      shouldFocusHeading.current = true;
      setReceipt(result);
    } catch {
      setErrors({ submission: RETRY_ERROR });
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    if (milestone.id === "mission" && !missionDate) {
      setErrors({ selection: "Choose a mission date to continue." });
      focusField("mission");
      return;
    }
    if (milestone.id === "cabin" && !cabinId) {
      setErrors({ selection: "Choose a cabin to continue." });
      focusField("cabin");
      return;
    }
    if (milestone.id === "guest") {
      const validated = guestSchema.safeParse(guest);
      if (!validated.success) {
        const fields = validated.error.flatten().fieldErrors;
        setErrors({ fullName: fields.fullName?.[0], email: fields.email?.[0] });
        focusField(fields.fullName?.length ? "fullName" : "email");
        return;
      }
      setGuest(validated.data);
    }

    if (step === FINAL_STEP) await sendRequest();
    else visit(step + 1);
  }

  return {
    step, direction, milestone, selectedMission, selectedCabin, guest, errors, receipt, pending, heading, form,
    back: () => visit(step - 1), selectMission, selectCabin, updateGuest, submit,
  };
}
