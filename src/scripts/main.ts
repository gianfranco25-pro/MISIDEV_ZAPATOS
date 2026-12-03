import { initCampaignCombos } from './campaign-combos';
import { initFaqAccordion } from './faq-accordion';
import { initHeroScene } from './hero-scene';
import { initInfoDialog } from './info-dialog';
import { initNavDrawer } from './nav-drawer';
import { initOnlineShowcase } from './online-showcase';
import { initOperationsTabs } from './operations-tabs';
import { initPlansMobileTabs } from './plans-mobile-tabs';
import { initQuoteSimulator } from './quote-simulator';
import { initScrollEffects } from './scroll-effects';
import { initSystemPreview } from './system-preview';

initNavDrawer();
initHeroScene();
initOperationsTabs();
initPlansMobileTabs();

const panelController = initInfoDialog();
initQuoteSimulator(panelController);
initCampaignCombos();
initOnlineShowcase(panelController);
initFaqAccordion();
initScrollEffects();
initSystemPreview();
