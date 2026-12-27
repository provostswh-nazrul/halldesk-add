// The halls shown in the apps = the halls in config.js + the halls added in the app, which come from the
// hall list server (window.HALLDESK_LIST_API) and are kept on the phone, so the apps open without waiting
// for it and still work if it does not answer. A hall with a link in config.js always uses that link.
(function () {
  var KEY = 'halldesk_list', HOURS_12 = 12 * 3600 * 1000;
  var LINK = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
  var API = LINK.test(window.HALLDESK_LIST_API || '') ? window.HALLDESK_LIST_API : '';
  var builtIn = (window.HALLDESK_HALLS || []).filter(function (h) { return h && h.code && h.name; }).map(function (h) {
    return { code: String(h.code).trim().toUpperCase(), name: h.name, api: String(h.api || '').trim() };
  });
  var halls = [], added = [], savedAt = 0, watchers = [], asking = null;

  function clean(list) {
    return (Array.isArray(list) ? list : []).filter(function (h) {
      return h && /^[A-Z]{2,6}$/.test(h.code) && /^[A-Za-z][A-Za-z0-9 .,'()-]{2,59}$/.test(h.name) && LINK.test(h.api);
    }).map(function (h) { return { code: h.code, name: h.name, api: h.api }; });
  }
  function merge() {
    halls.length = 0;                                   // the same array stays in use everywhere
    builtIn.forEach(function (h) {
      var a = h.api ? null : added.filter(function (x) { return x.code === h.code; })[0];
      halls.push({ code: h.code, name: h.name, api: a ? a.api : h.api, source: h.api ? 'file' : (a ? 'app' : '') });
    });
    added.forEach(function (a) {
      if (!builtIn.some(function (h) { return h.code === a.code; })) halls.push({ code: a.code, name: a.name, api: a.api, source: 'app' });
    });
  }
  function use(list) {                                  // a new answer from the server
    var before = JSON.stringify(added);
    added = clean(list); savedAt = Date.now(); merge();
    try { localStorage.setItem(KEY, JSON.stringify({ from: API, at: savedAt, halls: added })); window.HallList.saved = true; }
    catch (e) { window.HallList.saved = false; }
    return JSON.stringify(added) !== before;
  }
  function tell(changed) { watchers.forEach(function (f) { f(changed); }); }

  // Plain text body: a simple request, which Apps Script web apps accept from any website (as in api.js).
  function post(url, body) {
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 30000) : null;
    return fetch(url, { method: 'POST', body: JSON.stringify(body), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('No answer'); return r.json(); })
      .catch(function () { var e = new Error('The server did not answer.'); e.noAnswer = true; throw e; })
      .then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || 'Something went wrong.');
        return j.data || {};
      }).finally(function () { if (timer) clearTimeout(timer); });
  }

  window.HallList = {
    halls: halls, api: API, link: LINK, saved: false, post: post,
    onChange: function (f) { watchers.push(f); },       // f(changed) after every answer, also when it failed
    use: function (list) { var c = use(list); tell(c); },
    // Asks the server, at most every 12 hours unless now = true.
    refresh: function (now) {
      if (!API || (!now && Date.now() - savedAt < HOURS_12)) return Promise.resolve();
      if (!asking) {
        asking = post(API, { action: 'list' }).then(function (d) { return use(d.halls); }, function () { return false; })
          .then(function (changed) { asking = null; tell(changed); });
      }
      return asking;
    }
  };

  try {
    var kept = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (kept && API && kept.from === API) { added = clean(kept.halls); savedAt = Math.min(Number(kept.at) || 0, Date.now()); window.HallList.saved = true; }
  } catch (e) {}
  merge();
  window.HALLDESK_HALLS = halls;
})();
