/* Pulse: apply the reader's saved light or dark choice before the page paints. Stored only in this browser. */
(function(){ try { var t = localStorage.getItem('aiprof-theme'); if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t); } catch (e) {} })();
