/**
 * Red asterisk that marks a mandatory field; put it right after the label text. Labels are flex
 * boxes with a gap, which would float the asterisk away from the text, so inside a label the gap
 * is cancelled and the asterisk sits 2px from the last letter.
 */
export function RequiredMark() {
  return (
    <span
      aria-hidden="true"
      className="ml-0.5 text-destructive in-data-[slot=field-label]:-ml-1.5 in-data-[slot=label]:-ml-1.5"
    >
      *
    </span>
  );
}

/** Legend for the asterisk, e.g. under a dialog title or next to the form actions. */
export function RequiredHint() {
  return (
    <>
      Fields marked with <RequiredMark /> are required.
    </>
  );
}
