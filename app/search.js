// search.js — one job: filter the indicator index table on the Overview page.
// It reads the rows already in the page, hides the ones that do not match the
// query, and updates the visible count. No network, no data file.

(function () {
  var input = document.querySelector('#indicator-search');
  var table = document.querySelector('#indicator-index');
  if (!input || !table) return;
  var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
  var count = document.querySelector('#indicator-count');

  function applyFilter() {
    var q = input.value.trim().toLowerCase();
    var shown = 0;
    rows.forEach(function (row) {
      var hit = q === '' || row.textContent.toLowerCase().indexOf(q) !== -1;
      row.style.display = hit ? '' : 'none';
      if (hit) shown += 1;
    });
    if (count) count.textContent = shown + ' of ' + rows.length + ' indicators shown';
  }

  input.addEventListener('input', applyFilter);
  applyFilter();
})();
