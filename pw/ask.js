// After a test: did Safari offer to save the password? The answers stay in this browser and are shown on the list.
(function () {
  var t = +new URLSearchParams(location.search).get('t') || 1,
    box = document.createElement('div');
  box.innerHTML = '<h2>Test ' + t + ': did Safari offer to save a password?</h2>';
  [
    ['Yes', 'yes'],
    ['No', 'no'],
  ].forEach(function (q) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = q[0];
    b.onclick = function () {
      try {
        localStorage.setItem('pwtest-' + t, q[1]);
      } catch (e) {
        /* then not */
      }
      window.top.location.href = t < 8 ? t + 1 + '.html' : './';
    };
    box.append(b, ' ');
  });
  document.body.append(box);
})();
