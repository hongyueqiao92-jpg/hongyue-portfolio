'use strict';

const tablist = document.querySelector('.education-tabs');
const tabs = [...tablist.querySelectorAll('a')];
const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));

function selectTab(index) {
  tabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[i].hidden = !active;
  });
}

function syncLocation() {
  const destination = document.getElementById(location.hash.slice(1));
  const index = panels.findIndex(panel => panel.contains(destination));
  selectTab(index < 0 ? 0 : index);
  if (index >= 0 && destination !== panels[index]) destination.scrollIntoView();
}

function activateTab(index) {
  selectTab(index);
  const hash = tabs[index].hash;
  if (location.hash !== hash) history.pushState(null, '', hash);
}

tablist.setAttribute('role', 'tablist');
const sidebar = matchMedia('(min-width: 701px)');
function syncOrientation() {
  tablist.setAttribute('aria-orientation', sidebar.matches ? 'vertical' : 'horizontal');
}
sidebar.addEventListener('change', syncOrientation);
syncOrientation();
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    activateTab(index);
  });
  tab.addEventListener('keydown', event => {
    const destinations = {
      [sidebar.matches ? 'ArrowUp' : 'ArrowLeft']: (index + tabs.length - 1) % tabs.length,
      [sidebar.matches ? 'ArrowDown' : 'ArrowRight']: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (Object.hasOwn(destinations, event.key)) {
      event.preventDefault();
      const destination = destinations[event.key];
      tabs.forEach((item, i) => { item.tabIndex = i === destination ? 0 : -1; });
      tabs[destination].focus();
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      activateTab(index);
    }
  });
});

tablist.addEventListener('focusout', event => {
  if (tablist.contains(event.relatedTarget)) return;
  tabs.forEach(tab => { tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1; });
});

syncLocation();
addEventListener('hashchange', syncLocation);
