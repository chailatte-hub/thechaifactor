/* Password screen for selected case studies. Light gate only: content is still in the page source. */
(function () {
  var KEY = 'cs-unlocked';
  var HASH = 'ca9cfcfa498aa21bd1c28fd0a3396fd6ddf4d97403d0b7f0ee88ea6b87ee3223';
  var root = document.documentElement;
  var ok = false;
  try { ok = sessionStorage.getItem(KEY) === HASH; } catch (e) {}
  if (ok) return;
  root.classList.add('gated');

  var css = document.createElement('style');
  css.textContent =
    'html.gated body>*:not(.gate){visibility:hidden}' +
    'html.gated{overflow:hidden}' +
    '.gate{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:var(--bg,#fbfaf7);padding:24px}' +
    '.gate form{width:100%;max-width:360px}' +
    '.gate h1{font:700 clamp(28px,4vw,40px)/1.05 var(--display,system-ui);letter-spacing:-.03em;margin:0 0 10px;color:var(--ink,#161514)}' +
    '.gate p{margin:0 0 24px;color:var(--soft,#6c6a65);font-size:16px;line-height:1.5}' +
    '.gate label{display:block;font-size:14px;color:var(--soft,#6c6a65);margin-bottom:6px}' +
    '.gate .row{display:flex;gap:8px}' +
    '.gate input{flex:1;min-width:0;font:16px Geist,system-ui,sans-serif;padding:11px 16px;border:1px solid #d9d4cc;border-radius:999px;background:#fff;color:var(--ink,#161514)}' +
    '.gate input:focus{outline:2px solid var(--red,#e5322d);outline-offset:2px}' +
    '.gate button{font:500 15px Geist,system-ui,sans-serif;padding:11px 20px;border:0;border-radius:999px;background:var(--ink,#161514);color:#fff;cursor:pointer}' +
    '.gate .err{min-height:22px;margin:10px 0 0;color:var(--red,#e5322d);font-size:14px}' +
    '.gate a{display:inline-block;margin-top:20px;color:var(--soft,#6c6a65);font-size:15px}';
  document.head.appendChild(css);

  function sha(s) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
      return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
    });
  }

  function build() {
    var g = document.createElement('div');
    g.className = 'gate';
    g.innerHTML =
      '<form novalidate>' +
      '<h1>Password protected</h1>' +
      '<p>Enter the password to read it. If you don\'t have one, get in touch and I\'ll share it.</p>' +
      '<label for="gate-pw">Password</label>' +
      '<div class="row"><input id="gate-pw" type="password" autocomplete="current-password" required>' +
      '<button type="submit">Unlock</button></div>' +
      '<p class="err" role="alert"></p>' +
      '<a href="index.html">Back to all work</a>' +
      '</form>';
    document.body.appendChild(g);
    var f = g.querySelector('form'), i = g.querySelector('input'), err = g.querySelector('.err');
    i.focus();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      sha(i.value.trim().toLowerCase()).then(function (h) {
        if (h === HASH) {
          try { sessionStorage.setItem(KEY, h); } catch (x) {}
          root.classList.remove('gated');
          g.remove();
        } else {
          err.textContent = "That password didn't work. Check it and try again.";
          i.select();
        }
      });
    });
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
