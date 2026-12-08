(function () {
  'use strict';

  const banner = document.getElementById('analytics-consent');
  const settings = document.getElementById('analytics-settings');
  if (!banner || !settings) return;

  const code = banner.dataset.siteCode;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(code)) return;

  const accept = document.getElementById('analytics-accept');
  const reject = document.getElementById('analytics-reject');
  const cookieName = 'analytics_preference';
  let preference = readPreference();
  let analyticsStarted = false;

  function readPreference() {
    const cookie = document.cookie.split(';').map(value => value.trim())
      .find(value => value.startsWith(cookieName + '='));
    return cookie ? cookie.slice(cookieName.length + 1) : '';
  }

  function rememberPreference(value) {
    preference = value;
    document.cookie = cookieName + '=' + value + '; Max-Age=15552000; Path=/; SameSite=Lax' +
      (location.protocol === 'https:' ? '; Secure' : '');
  }

  function startAnalytics() {
    if (analyticsStarted || preference !== 'accepted') return;
    analyticsStarted = true;
    const script = document.createElement('script');
    script.async = true;
    script.dataset.goatcounter = 'https://' + code + '.goatcounter.com/count';
    script.src = 'https://gc.zgo.at/count.js';
    document.head.appendChild(script);
  }

  function closeBanner() {
    banner.hidden = true;
    if (banner.contains(document.activeElement)) settings.focus();
  }

  accept.addEventListener('click', function () {
    rememberPreference('accepted');
    closeBanner();
    startAnalytics();
  });

  reject.addEventListener('click', function () {
    rememberPreference('rejected');
    closeBanner();
    // Reload after withdrawal to remove the previously loaded analytics script.
    if (analyticsStarted) location.reload();
  });

  settings.addEventListener('click', function () {
    banner.hidden = false;
    reject.focus();
  });

  document.addEventListener('click', function (event) {
    if (preference !== 'accepted' || !window.goatcounter ||
        typeof window.goatcounter.count !== 'function') return;

    const link = event.target.closest('a');
    if (!link) return;
    const publication = link.closest('.publication-card');
    if (publication && link.matches('.pub-link, .pub-title a')) {
      const title = publication.querySelector('.pub-title').textContent.trim();
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      window.goatcounter.count({path: 'publication-' + slug, title: title, event: true});
    } else if (link.matches('.cv-download')) {
      window.goatcounter.count({path: 'cv-download', title: 'CV download', event: true});
    }
  });

  if (preference === 'accepted') startAnalytics();
  else if (preference !== 'rejected') banner.hidden = false;
})();
