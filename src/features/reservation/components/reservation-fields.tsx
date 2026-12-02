import type { GuestDetails, GuestField } from "../model/reservation";
import { GUEST_FIELDS, type ReservationErrors } from "../model/steps";

type Choice<Value extends string> = { value: Value; label: string; details: string };

export function ReservationChoices<Value extends string>({
  name, legend, options, selected, error, onSelect,
}: {
  name: "mission" | "cabin";
  legend: string;
  options: Choice<Value>[];
  selected?: Value;
  error?: string;
  onSelect: (value: Value) => void;
}) {
  const errorId = `${name}-selection-error`;
  return (
    <>
      <fieldset className="reserve-options" aria-describedby={error ? errorId : undefined}>
        <legend className="sr-only">{legend}</legend>
        {options.map(({ value, label, details }) => (
          <label className="reserve-option" key={value}>
            <input name={name} type="radio" value={value} required checked={selected === value} onChange={() => onSelect(value)} />
            <span className="option-details"><strong>{label}</strong><span>{details}</span></span>
          </label>
        ))}
      </fieldset>
      {error && <p className="field-error" id={errorId} role="alert">{error}</p>}
    </>
  );
}

export function GuestFields({ guest, errors, onChange }: {
  guest: GuestDetails;
  errors: ReservationErrors;
  onChange: (field: GuestField, value: string) => void;
}) {
  return (
    <div className="guest-fields">
      {GUEST_FIELDS.map(({ id, label, type, autoComplete, maxLength }) => (
        <div className="guest-field" key={id}>
          <label htmlFor={id}>{label}</label>
          <input
            id={id} name={id} type={type} autoComplete={autoComplete} maxLength={maxLength} required
            value={guest[id]} aria-invalid={errors[id] ? true : undefined}
            aria-describedby={errors[id] ? `${id}-error` : undefined}
            onChange={(event) => onChange(id, event.target.value)}
          />
          {errors[id] && <p className="field-error" id={`${id}-error`} role="alert">{errors[id]}</p>}
        </div>
      ))}
    </div>
  );
}
