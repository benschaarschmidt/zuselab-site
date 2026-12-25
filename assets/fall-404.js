(function () {
  var p = location.pathname, l = p.toLowerCase();
  if (p !== l && l.indexOf('/assets/') !== 0) {
    location.replace(l + location.search + location.hash);
  }
})();
