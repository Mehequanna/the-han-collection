// Simple footer loader: fetches footer.html and inserts into element with id "site-footer"
// Place this file after your other scripts (it runs on DOMContentLoaded)
document.addEventListener('DOMContentLoaded', function () {
  // Try a few relative paths so this works whether the page is served from
  // root, a subfolder, or opened in an editor that changes base paths.
  var tryPaths = [
    'footer.html',
    './footer.html',
    '/footer.html',
    // path relative to current document directory
    (function () {
      var p = window.location.pathname || ''; // when served via http(s)
      // remove filename
      p = p.replace(/\/[^\/]*$/, '/');
      return p + 'footer.html';
    })(),
  ];

  var placeholder = document.getElementById('site-footer');

  // Helper to insert HTML into the page in a consistent way
  function insertHtml(html) {
    if (placeholder) {
      placeholder.innerHTML = html;
      return true;
    }
    var existingFooter = document.querySelector('footer');
    if (existingFooter) {
      existingFooter.outerHTML = html;
      return true;
    }
    document.body.insertAdjacentHTML('beforeend', html);
    return true;
  }

  // If the page was opened via file:// the browser often blocks fetch/XHR for
  // local files — warn the developer and still try the requests.
  if (window.location.protocol === 'file:') {
    // eslint-disable-next-line no-console
    console.warn('[load-footer] page served over file:// — some browsers block fetch for local files.');
  }

  // Try each candidate path in sequence until one succeeds.
  (async function loadFooter() {
    var lastError = null;
    for (var i = 0; i < tryPaths.length; i++) {
      var p = tryPaths[i];
      if (!p) continue;
      try {
        var res = await fetch(p, { cache: 'no-store' });
        if (!res.ok) {
          lastError = new Error('Failed to load ' + p + ' (status ' + res.status + ')');
          continue;
        }
        var html = await res.text();
        insertHtml(html);
        return; // success
      } catch (err) {
        lastError = err;
        // try next path
      }
    }

    // All attempts failed — show diagnostic in console and a small fallback comment
    // inside the placeholder so it's visible when inspecting the DOM.
    // eslint-disable-next-line no-console
    console.error('[load-footer] Unable to load footer.html from tried paths:', tryPaths, lastError);
    if (placeholder) {
      placeholder.innerHTML = '<!-- load-footer: failed to fetch footer.html — serve the site via a local HTTP server (e.g. `python -m http.server`) or check the console for attempted paths -->';
    }
  })();
});
