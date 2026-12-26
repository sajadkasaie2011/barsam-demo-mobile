/* BARSAM demo portal route guard. Not production authentication. */
(function () {
  'use strict';
  let session = null;
  try { session = JSON.parse(localStorage.getItem('barsam-portal-session') || 'null'); } catch (e) {}
  const expected = document.body.classList.contains('admin-body') ? 'admin' : 'developer';
  if (!session || session.role !== expected) {
    window.location.replace('auth.html');
    return;
  }
  window.BARSAM_PORTAL_SESSION = session;
  window.BARSAM_PORTAL_LOGOUT = function () {
    try { localStorage.removeItem('barsam-portal-session'); } catch (e) {}
    window.location.replace('auth.html');
  };
})();
