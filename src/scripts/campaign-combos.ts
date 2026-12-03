import { OFFICIAL_COMBOS_BY_ID, OFFICIAL_COMBO_LIST, type ComboId } from '../data/pricing';
import { formatMoney } from '../domain/quote';
import { bindTabKeys } from './utils';

export function initCampaignCombos(): void {
  const comboTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-combo-tab]'));
  if (comboTabs.length === 0) return;

  const campaignSimBtn = document.getElementById('campaign-sim-btn') as HTMLButtonElement | null;
  const twinStage = document.getElementById('twin-stage');
  const twinWebTag = document.getElementById('twin-web-tag');
  const twinPosTag = document.getElementById('twin-pos-tag');
  const twinSyncBadge = document.getElementById('twin-sync-badge');
  const twinWebState = document.getElementById('twin-web-state');
  const twinCaption = document.getElementById('twin-caption');

  const selectComboTab = (index: number, moveFocus: boolean): void => {
    const targetTab = comboTabs[index];
    if (!targetTab) return;
    const key = targetTab.dataset.comboTab as ComboId | undefined;
    if (!key) return;
    const meta = OFFICIAL_COMBOS_BY_ID[key];
    if (!meta) return;

    comboTabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    if (campaignSimBtn) {
      campaignSimBtn.dataset.selectCombo = key;
      campaignSimBtn.textContent = `Simular ${meta.shortTitle} · ${formatMoney(meta.price)}`;
    }

    if (twinStage) {
      twinStage.dataset.combo = key;
      OFFICIAL_COMBO_LIST.forEach((combo) => {
        const img = document.getElementById(`twin-img-${combo.id}`);
        if (img) img.classList.toggle('is-on', combo.id === key);
      });
    }

    if (twinWebTag) twinWebTag.textContent = meta.webTag;
    if (twinPosTag) twinPosTag.textContent = meta.posTag;
    if (twinSyncBadge) twinSyncBadge.textContent = meta.sync;
    if (twinWebState) twinWebState.textContent = meta.webState;
    if (twinCaption) twinCaption.textContent = meta.caption;

    if (moveFocus) targetTab.focus();
  };

  bindTabKeys(comboTabs, selectComboTab);
}
