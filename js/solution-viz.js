/* ==========================================================================
   KidMap — solution-viz.js
   Interactive "four dimensions → AI engine → personalized pathway"
   visualization for the Our Solution section.
   ========================================================================== */
(function () {
  'use strict';

  var DATA = {
    listening: {
      icon: '#i-headphones',
      title: 'Listening',
      desc: 'How a child understands spoken language, follows instructions, and processes information by ear.',
      obs: [
        'Comprehension of spoken stories and explanations',
        'Responses to verbal instructions',
        'Auditory attention and focus patterns'
      ],
      resp: 'A strength in listening can become the anchor for supporting reading comprehension.'
    },
    speaking: {
      icon: '#i-mic',
      title: 'Speaking',
      desc: 'How a child expresses ideas, builds sentences, and communicates understanding aloud.',
      obs: [
        'Vocabulary used in everyday speech',
        'Sentence structure and flow',
        'Confidence when expressing ideas'
      ],
      resp: 'Expressive strengths guide how new concepts are introduced along the pathway.'
    },
    reading: {
      icon: '#i-book',
      title: 'Reading',
      desc: 'How a child decodes text, reads with fluency, and understands written material.',
      obs: [
        'Decoding and word recognition',
        'Reading pace and accuracy',
        'Comprehension of passages'
      ],
      resp: 'Decoding patterns shape which exercises are matched next — and when to adjust difficulty.'
    },
    writing: {
      icon: '#i-pencil',
      title: 'Writing',
      desc: 'How a child composes ideas, spells, and organizes thoughts on paper.',
      obs: [
        'Spelling patterns',
        'Organization of ideas',
        'Sentence construction'
      ],
      resp: 'Writing reveals connections to reading and speaking development — one picture, four dimensions.'
    }
  };

  var ORDER = ['listening', 'speaking', 'reading', 'writing'];
  var svg = document.getElementById('solutionViz');
  var body = document.getElementById('dimBody');
  if (!svg || !body) { return; }

  var panel = body.closest('.dim-panel');
  var nodes = Array.prototype.slice.call(svg.querySelectorAll('.viz-node'));
  var links = Array.prototype.slice.call(svg.querySelectorAll('.vlink'));
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.dim-tab'));

  var current = ORDER[0];
  var autoTimer = null;
  var manual = false;

  function highlight(dim) {
    nodes.forEach(function (n) {
      n.classList.toggle('is-active', n.getAttribute('data-dim') === dim);
    });
    links.forEach(function (l) {
      l.classList.toggle('is-active', l.getAttribute('data-dim') === dim);
    });
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-dim') === dim;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function render(dim) {
    var d = DATA[dim];
    body.classList.add('is-switching');
    window.setTimeout(function () {
      document.getElementById('dimTitle').textContent = d.title;
      document.getElementById('dimDesc').textContent = d.desc;
      document.getElementById('dimResp').textContent = d.resp;
      var useEl = panel.querySelector('#dimIcon use');
      if (useEl) { useEl.setAttribute('href', d.icon); }
      panel.setAttribute('data-dim', dim);
      var ul = document.getElementById('dimObs');
      ul.innerHTML = '';
      d.obs.forEach(function (text) {
        var li = document.createElement('li');
        li.textContent = text;
        ul.appendChild(li);
      });
      body.classList.remove('is-switching');
    }, 180);
  }

  function activate(dim, fromUser) {
    if (dim === current) { return; }
    current = dim;
    highlight(dim);
    render(dim);
    if (fromUser) {
      manual = true;
      stopAuto();
    }
  }

  /* Auto-cycle (paused on hover, stopped permanently after user interaction) */
  function startAuto() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    stopAuto();
    autoTimer = window.setInterval(function () {
      var next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
      activate(next, false);
    }, 4200);
  }
  function stopAuto() {
    if (autoTimer) {
      window.clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  /* Diagram node events */
  nodes.forEach(function (n) {
    var dim = n.getAttribute('data-dim');
    n.addEventListener('click', function () { activate(dim, true); });
    n.addEventListener('mouseenter', function () { activate(dim, false); });
    n.addEventListener('focus', function () { activate(dim, true); });
    n.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate(dim, true);
      }
    });
  });

  /* Tab events */
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      activate(t.getAttribute('data-dim'), true);
    });
  });

  /* Pause auto-cycle while the reader is exploring the diagram */
  var wrap = document.querySelector('.solution-grid');
  if (wrap) {
    wrap.addEventListener('mouseenter', stopAuto);
    wrap.addEventListener('mouseleave', function () {
      if (!manual) { startAuto(); }
    });
  }

  /* Initial state: listening highlighted (matches server-rendered panel) */
  highlight(current);
  startAuto();
})();