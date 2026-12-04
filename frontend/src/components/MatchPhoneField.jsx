export function MatchPhoneField({ value, onChange }) {
  return (
    <label className="block">
      <span className="text-sm font-bold">Phone number (optional)</span>
      <input type="tel" autoComplete="tel" maxLength={32} inputMode="tel"
        value={value} onChange={event => onChange(event.target.value)}
        aria-describedby="match-phone-help" data-testid="match-phone-input"
        placeholder="+91 98765 43210" className="mt-2 w-full min-h-12 rounded-xl border border-[#cfc4b2] bg-white px-3" />
      <span id="match-phone-help" className="mt-2 block text-sm text-[#63564c]">
        Enter a number to share it in the Inbox and connection email when a hello is accepted. Leave it blank to keep your number private.
      </span>
    </label>
  );
}
