(function () {
'use strict';
var r = document.documentElement, t = 'light';
try { t = localStorage.getItem('ls-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) {}
if (t !== 'dark' && t !== 'light') t = 'light';
r.setAttribute('data-theme', t);
r.classList.add('js');
})();
