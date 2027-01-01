import { activeSheet } from './dialog';

/** A cancelled event tells Android the page already handled Back. */
export function installAndroidBack() {
  const back = (event: Event) => {
    const sheet = activeSheet();
    const dialog = Array.from((sheet ?? document).querySelectorAll('[role="dialog"], [role="alertdialog"], [role="menu"]'))
      .find(element => !element.closest('[inert]'));
    if (dialog) {
      event.preventDefault();
      const cancel = dialog.querySelector<HTMLButtonElement>('.app-lock-cancel');
      if (cancel) cancel.click();
      else if (!dialog.classList.contains('app-lock')) {
        dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      }
      return;
    }
    if (sheet) {
      event.preventDefault();
      if (sheet.dispatchEvent(new Event('cancel', { cancelable: true }))) sheet.close();
      return;
    }
    const link = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-android-back]'))
      .find(anchor => !anchor.closest('[inert]'));
    if (!link) return;
    event.preventDefault();
    // Pop the existing parent, including any intermediate Add site steps.
    const navigation = (window as Window & { navigation?: { currentEntry?: { index: number }; entries(): { url: string; index: number }[] } }).navigation;
    const index = navigation?.currentEntry?.index ?? 0;
    const parent = navigation?.entries().slice(0, index).reverse().find(entry => entry.url === link.href);
    if (parent) window.history.go(parent.index - index);
    else link.click();
  };
  window.addEventListener('gooncave-back', back, true);
  return () => window.removeEventListener('gooncave-back', back, true);
}
