// The ragged bottom edge of the stage, where the dark tears off into the page.
const TEAR =
  "M0 26V13l28 4 22-9 31 7 26-10 34 9 29-6 24 8 37-11 27 9 33-5 25 8 30-10 36 7 23-6 31 9 28-8 34 6 26-9 29 10 35-7 24 5 32-9 27 8 30-6 33 9 25-10 36 8 28-5 23 7 34-9 29 6 31-8 26 9 35-6 24 7 30-10 33 8 27-5 29 6V26Z";

export function Tear() {
  return (
    <svg className="mess-tear" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden>
      <path d={TEAR} fill="currentColor" />
    </svg>
  );
}
