export const openDialogs = '[role="dialog"], [role="alertdialog"], dialog[open]';

export function activeSheet() {
  return document.activeElement?.closest<HTMLDialogElement>('dialog[open]') ??
    Array.from(document.querySelectorAll<HTMLDialogElement>('dialog[open]')).at(-1);
}
