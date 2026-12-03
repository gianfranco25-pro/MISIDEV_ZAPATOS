import { bindTabKeys } from './utils';

export function initOperationsTabs(): void {
  const tabList = document.querySelector('.workflow-tabs');
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.workflow-tab'));
  if (!tabList || tabs.length === 0) return;

  const activateTab = (index: number, moveFocus: boolean): void => {
    const nextTab = tabs[index];
    if (!nextTab) return;

    tabs.forEach((tab) => {
      const selected = tab === nextTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const controlsId = tab.getAttribute('aria-controls');
      const panel = controlsId ? document.getElementById(controlsId) : null;
      if (panel) panel.hidden = !selected;
    });

    if (moveFocus) {
      nextTab.focus();
      nextTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  bindTabKeys(tabs, activateTab);
  const initialIndex = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
  activateTab(initialIndex, false);
}
