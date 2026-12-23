const VISIT = "demo-visit";

/** The mark lasts as long as the tab, also when it reloads. */
export function startVisit() {
  sessionStorage.setItem(VISIT, "open");
}

export function endVisit() {
  sessionStorage.removeItem(VISIT);
}

/** True when the demo was closed: neither this tab nor any other has it open. */
export async function isNewVisit(): Promise<boolean> {
  if (sessionStorage.getItem(VISIT)) return false;
  const locks = await navigator.locks?.query();
  return !locks?.held?.some(({ name }) => name === VISIT);
}

/** Lets other tabs know that the demo is open in this one. Returns how to stop. */
export function holdVisit(): () => void {
  let release = () => {};
  const closed = new Promise<void>((resolve) => {
    release = resolve;
  });
  navigator.locks?.request(VISIT, { mode: "shared" }, () => closed);
  return release;
}
