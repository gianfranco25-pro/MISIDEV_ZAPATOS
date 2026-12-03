import { bindTabKeys, onMediaChange } from './utils';

export function initFaqAccordion(): void {
  const faqList = document.getElementById('faq-list');
  if (!faqList) return;

  const faqItems = Array.from(faqList.querySelectorAll('details')).map((d) => ({
    question: d.querySelector('summary span')?.textContent?.trim() ?? '',
    answer: d.querySelector('.faq-answer')?.textContent?.trim() ?? ''
  }));

  const faqTabs = document.createElement('div');
  faqTabs.className = 'faq-tabs';
  faqTabs.setAttribute('role', 'tablist');
  faqTabs.setAttribute('aria-orientation', 'vertical');
  faqTabs.setAttribute('aria-label', 'Preguntas frecuentes');

  const faqStage = document.createElement('div');
  faqStage.className = 'faq-stage';

  const tabEls = faqItems.map((item, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'faq-tab';
    tab.id = `faq-tab-${i}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `faq-ans-${i}`);
    tab.textContent = item.question;
    faqTabs.append(tab);

    const ans = document.createElement('div');
    ans.className = 'faq-ans';
    ans.id = `faq-ans-${i}`;
    ans.setAttribute('role', 'tabpanel');
    ans.setAttribute('aria-labelledby', tab.id);
    const p = document.createElement('p');
    p.textContent = item.answer;
    ans.append(p);
    faqStage.append(ans);
    return { tab, ans };
  });

  const selectFaq = (index: number, moveFocus: boolean): void => {
    tabEls.forEach(({ tab, ans }, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      ans.classList.toggle('is-active', i === index);
    });
    if (moveFocus) tabEls[index]?.tab.focus();
  };

  bindTabKeys(
    tabEls.map((t) => t.tab),
    selectFaq
  );
  selectFaq(0, false);
  faqList.after(faqTabs, faqStage);

  const wideFaq = window.matchMedia('(min-width: 64rem)');
  const layoutFaq = (): void => {
    faqList.hidden = wideFaq.matches;
    faqTabs.hidden = !wideFaq.matches;
    faqStage.hidden = !wideFaq.matches;
  };
  layoutFaq();
  onMediaChange(wideFaq, layoutFaq);
}
