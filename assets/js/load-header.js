// Small client-side include for header partial
// Usage: place <div id="shared-header"></div> where you want the header,
// then include <script src="js/load-header.js"></script> before </body>.

(function () {
  'use strict';

  // Try several candidate URLs for header.html: relative then absolute root
  const headerPaths = ['header.html', '/header.html'];

  function findPlaceholders() {
    const byId = document.getElementById('shared-header');
    const byAttr = Array.from(document.querySelectorAll('[data-include="header"]'));
    const list = [];
    if (byId) list.push(byId);
    list.push(...byAttr);
    return list;
  }

  async function fetchHeaderText() {
    for (const p of headerPaths) {
      try {
        const res = await fetch(p, {cache: 'no-store'});
        if (res.ok) {
          return await res.text();
        }
      } catch (e) {
        // try next
      }
    }
    throw new Error('Could not fetch header.html from any known location.');
  }

  function runInlineScripts(container) {
    // Find script tags inside the injected content and re-run them so they execute.
    const scripts = container.querySelectorAll('script');
    scripts.forEach((oldScript) => {
      const newScript = document.createElement('script');
      // copy attributes
      for (let i = 0; i < oldScript.attributes.length; i++) {
        const attr = oldScript.attributes[i];
        newScript.setAttribute(attr.name, attr.value);
      }
      if (oldScript.src) {
        // external script
        newScript.src = oldScript.src;
        newScript.async = false; // preserve execution order
      } else {
        newScript.textContent = oldScript.textContent;
      }
      // replace the old script with the new one to trigger execution
      oldScript.parentNode.replaceChild(newScript, oldScript);
    });
  }

  async function init() {
    const placeholders = findPlaceholders();
    if (!placeholders.length) return; // nothing to do

    let text;
    try {
      text = await fetchHeaderText();
    } catch (err) {
      // graceful failure
      console.error('load-header.js:', err);
      return;
    }

    placeholders.forEach((el) => {
      // Insert the header HTML
      el.innerHTML = text;
      // Re-run any scripts that were part of the header partial
      runInlineScripts(el);
    });

    // Dispatch a custom event so other scripts can initialize things after header loads
    try {
      const evt = new CustomEvent('sharedHeaderLoaded', {detail: {placeholders: placeholders}});
      window.dispatchEvent(evt);
    } catch (e) {
      // ignore
    }
  }

  // Run on DOMContentLoaded or immediately if already parsed
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
