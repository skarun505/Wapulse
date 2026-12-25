(function () {
  var script = document.currentScript;
  if (!script) return;
  var account = script.getAttribute('data-account') || 'demo';
  var phone = (script.getAttribute('data-phone') || '').replace(/[^0-9]/g, '');
  var color = script.getAttribute('data-color') || '#10b981';
  var greeting = script.getAttribute('data-greeting') || 'Hi! How can we help you on WhatsApp?';

  var btn = document.createElement('button');
  btn.setAttribute('aria-label', 'Chat with us on WhatsApp');
  btn.style.cssText =
    'position:fixed;right:20px;bottom:20px;z-index:2147483647;background:' +
    color +
    ';color:#fff;border:none;border-radius:9999px;padding:12px 18px;font:600 14px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.18);cursor:pointer;display:flex;align-items:center;gap:8px;';
  btn.textContent = 'Chat on WhatsApp';

  btn.addEventListener('click', function () {
    var msg = encodeURIComponent(greeting + ' (ref:' + account + ')');
    var url = phone ? 'https://wa.me/' + phone + '?text=' + msg : 'https://wa.me/?text=' + msg;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  document.body.appendChild(btn);
})();
