import { toInches } from './measure.ts';

export const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document): T =>
  root.querySelector(sel) as T;

export const val = (form: HTMLFormElement, name: string): string =>
  ((form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? '').trim();

/** Reads a LengthInput pair (<name>-ft and <name>-in). Returns undefined when both are empty. */
export const lengthOf = (form: HTMLFormElement, name: string): number | null | undefined => {
  const ft = val(form, `${name}-ft`);
  const inch = val(form, `${name}-in`);
  if (ft === '' && inch === '') return undefined;
  return toInches(ft, inch);
};

export const numOf = (form: HTMLFormElement, name: string): number | undefined => {
  const v = val(form, name);
  if (v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
};

/** Writes text into every [data-out="key"] element inside root. */
export const show = (root: ParentNode, values: Record<string, string>): void => {
  for (const [key, text] of Object.entries(values)) {
    root.querySelectorAll(`[data-out="${key}"]`).forEach((el) => (el.textContent = text));
  }
};

export const bind = (form: HTMLFormElement, run: () => void): void => {
  form.addEventListener('input', run);
  form.addEventListener('change', run);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run();
  });
  run();
};
