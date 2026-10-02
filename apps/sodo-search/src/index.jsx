import React from 'react';
import ReactDOM from 'react-dom';

import './index.css';
import App from './app';
import { observeScriptLocale } from './observe-script-locale';

const ROOT_DIV_ID = 'sodo-search-root';

function addRootDiv() {
  const elem = document.createElement('div');
  elem.id = ROOT_DIV_ID;
  document.body.appendChild(elem);
}

function getScriptTag() {
  /**
   * @type {HTMLElement}
   */
  return document.querySelector('script[data-sodo-search]');
}

function getSiteData(scriptTag) {
  if (scriptTag) {
    const adminUrl = scriptTag.dataset.sodoSearch;
    // secretlint-disable-next-line @secretlint/secretlint-rule-pattern
    const apiKey = scriptTag.dataset.key;
    const stylesUrl = scriptTag.dataset.styles;
    const locale = scriptTag.dataset.locale || 'en';
    const outfitRegularUrl = scriptTag.dataset.outfitRegular;
    const outfitBoldUrl = scriptTag.dataset.outfitBold;
    return { adminUrl, apiKey, stylesUrl, locale, outfitRegularUrl, outfitBoldUrl };
  }
  return {};
}

function setup() {
  addRootDiv();
}

function init() {
  const scriptTag = getScriptTag();
  const { adminUrl, apiKey, stylesUrl, locale, outfitRegularUrl, outfitBoldUrl } =
    getSiteData(scriptTag);
  const adminBaseUrl = (adminUrl || window.location.origin)?.replace(/\/+$/, '');
  setup();

  const root = document.getElementById(ROOT_DIV_ID);

  // Rendering the same element tree into the same root updates the mounted App's
  // props instead of remounting it, so a locale change keeps the popup, query and
  // search index.
  const renderApp = (appLocale) => {
    ReactDOM.render(
      <React.StrictMode>
        <App
          adminUrl={adminBaseUrl}
          apiKey={apiKey}
          stylesUrl={stylesUrl}
          locale={appLocale}
          outfitRegularUrl={outfitRegularUrl}
          outfitBoldUrl={outfitBoldUrl}
        />
      </React.StrictMode>,
      root,
    );
  };

  renderApp(locale);

  if (scriptTag) {
    observeScriptLocale(scriptTag, (nextLocale) => renderApp(nextLocale || 'en'));
  }
}

init();
