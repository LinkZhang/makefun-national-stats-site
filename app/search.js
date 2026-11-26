// search.js — the fact finder on the Start page. It only works with the
// rows already printed in the page: typing narrows them, clearing the
// box brings them all back, and the line under the box reports how
// many of the facts are still visible. No network, no data file.

(function () {
  'use strict';

  var box = document.querySelector('#fact-finder');
  var grid = document.querySelector('#fact-grid');
  if (!box || !grid) return;

  var entries = Array.prototype.slice.call(grid.querySelectorAll('tbody tr'));
  var tally = document.querySelector('#fact-tally');
  var total = entries.length;

  function refresh() {
    var needle = box.value.trim().toLowerCase();
    var visible = 0;
    entries.forEach(function (row) {
      var match = needle === '' || row.textContent.toLowerCase().indexOf(needle) !== -1;
      row.hidden = !match;
      if (match) visible += 1;
    });
    if (tally) {
      tally.textContent = visible + ' of ' + total + ' facts shown';
    }
  }

  box.addEventListener('input', refresh);
  refresh();
})();
