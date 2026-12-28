/* Data Engineering Zoomcamp weekly plan — rendering and progress */

(function () {
  "use strict";

  var STORE_KEY = "dez-weekly-plan-v1";

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  var state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      /* storage can be blocked; checkboxes still work for the session */
    }
  }

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function keysFor(week) {
    var keys = [];
    week.lessons.forEach(function (_, i) { keys.push("w" + week.n + "-l" + i); });
    week.steps.forEach(function (_, i) { keys.push("w" + week.n + "-s" + i); });
    week.done.forEach(function (_, i) { keys.push("w" + week.n + "-d" + i); });
    return keys;
  }

  function weekProgress(week) {
    var keys = keysFor(week);
    var done = keys.filter(function (k) { return state[k]; }).length;
    return {
      done: done,
      total: keys.length,
      pct: keys.length ? Math.round((done / keys.length) * 100) : 0
    };
  }

  function overallProgress() {
    var done = 0;
    var total = 0;
    WEEKS.forEach(function (w) {
      var p = weekProgress(w);
      done += p.done;
      total += p.total;
    });
    return { done: done, total: total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function checkbox(key, label) {
    var checked = state[key] ? " checked" : "";
    return '<label class="check"><input type="checkbox" data-key="' + key + '"' + checked +
      '><span class="sr">' + esc(label) + "</span></label>";
  }

  function setBar(el, pct) {
    if (el) el.style.width = pct + "%";
  }

  /* ---------------- index page ---------------- */

  function renderIndex() {
    var roadmap = document.getElementById("roadmap-weeks");
    if (!roadmap) return;

    var phases = [];
    WEEKS.forEach(function (w) {
      var last = phases[phases.length - 1];
      if (!last || last.name !== w.phase) {
        phases.push({ name: w.phase, weeks: [w] });
      } else {
        last.weeks.push(w);
      }
    });

    roadmap.innerHTML = phases.map(function (phase) {
      var cards = phase.weeks.map(function (w) {
        var p = weekProgress(w);
        var isDone = p.total > 0 && p.done === p.total;
        var badge = isDone
          ? '<span class="badge done">Done</span>'
          : w.homework
            ? '<span class="badge">Homework</span>'
            : '<span class="badge plain">Build</span>';
        return (
          '<a class="week-card' + (isDone ? " is-done" : "") + '" href="week.html?w=' + w.n + '">' +
            '<div class="top"><span class="week-no">Week ' + w.n + "</span>" + badge + "</div>" +
            "<h3>" + esc(w.title) + "</h3>" +
            '<span class="module">' + esc(w.module) + "</span>" +
            '<p class="goal">' + esc(w.goal) + "</p>" +
            '<div class="foot">' +
              '<div class="bar small"><span style="width:' + p.pct + '%"></span></div>' +
              '<span class="frac">' + p.done + "/" + p.total + "</span>" +
            "</div>" +
          "</a>"
        );
      }).join("");

      return (
        '<div class="phase">' +
          '<div class="phase-head"><h3>' + esc(phase.name) + '</h3><span class="rule"></span></div>' +
          '<div class="week-grid">' + cards + "</div>" +
        "</div>"
      );
    }).join("");

    refreshOverall();
    var reset = document.getElementById("reset-progress");
    if (reset) {
      reset.addEventListener("click", function () {
        if (!window.confirm("Clear all check marks?")) return;
        state = {};
        saveState();
        renderIndex();
        document.querySelectorAll("input[data-key]").forEach(function (box) { box.checked = false; });
      });
    }
  }

  function refreshOverall() {
    var p = overallProgress();
    var pct = document.getElementById("overall-pct");
    var count = document.getElementById("overall-count");
    var bar = document.getElementById("overall-bar");
    if (pct) pct.textContent = p.pct + "%";
    if (count) count.textContent = p.done + " of " + p.total + " checkpoints complete";
    setBar(bar, p.pct);
  }

  /* ---------------- week page ---------------- */

  function weekFromQuery() {
    var id = parseInt(new URLSearchParams(window.location.search).get("w"), 10);
    if (!id) return WEEKS[0];
    for (var i = 0; i < WEEKS.length; i++) {
      if (WEEKS[i].n === id) return WEEKS[i];
    }
    return null;
  }

  function lessonItem(lesson, week) {
    var i = week.lessons.indexOf(lesson);
    var url = esc(lesson.url);
    return (
      "<li>" +
        checkbox("w" + week.n + "-l" + i, "Watched: " + lesson.title) +
        '<div class="ltext">' +
          '<a class="ltitle" href="' + url + '" target="_blank" rel="noopener">' + esc(lesson.title) + "</a>" +
          (lesson.note ? '<div class="lmeta">' + esc(lesson.note) + "</div>" : "") +
        "</div>" +
        '<span class="play">' + esc(lesson.kind) + "</span>" +
      "</li>"
    );
  }

  function renderPractice(week) {
    var items = (typeof PRACTICE !== "undefined" && PRACTICE[week.n]) || [];
    if (!items.length) return "";

    return '<section class="panel" id="practice">' +
      '<div class="panel-head"><h2>Practice problems</h2>' +
        '<span class="hint">' + items.length + ' levels · write first</span></div>' +
      '<p class="practice-intro">Write your own code before you open an answer. The expected answer stays hidden until you ask for it.</p>' +
      '<ol class="problems">' +
      items.map(function (p, i) {
        var code = p.answerCode
          ? '<pre><button class="copy" type="button" data-copy>Copy</button><code>' + esc(p.answerCode) + "</code></pre>"
          : "";
        return '<li class="problem">' +
          '<div class="phead">' +
            '<span class="level ' + esc(p.level.toLowerCase()) + '">' + esc(p.level) + "</span>" +
            "<h3>" + esc(p.title) + "</h3>" +
          "</div>" +
          '<div class="body">' + p.prompt + "</div>" +
          '<details class="answer">' +
            '<summary><span class="when-closed">Show answer</span><span class="when-open">Hide answer</span></summary>' +
            '<div class="answer-body">' + (p.answer || "") + code + "</div>" +
          "</details>" +
        "</li>";
      }).join("") +
      "</ol></section>";
  }

  function renderWeek() {
    var host = document.getElementById("week-view");
    if (!host) return;

    var week = weekFromQuery();
    if (!week) {
      host.innerHTML = '<p>That week does not exist. <a href="index.html">Go to the plan</a>.</p>';
      return;
    }

    document.title = "Week " + week.n + ": " + week.title + " — DE Zoomcamp plan";

    var p = weekProgress(week);
    var prev = WEEKS[week.n - 2];
    var next = WEEKS[week.n];

    var side = '<aside class="side" aria-label="All weeks">' +
      "<h2>The plan</h2><ol>" +
      WEEKS.map(function (w) {
        var wp = weekProgress(w);
        var complete = wp.total > 0 && wp.done === wp.total;
        return '<li><a href="week.html?w=' + w.n + '"' + (w.n === week.n ? ' class="current" aria-current="page"' : "") + ">" +
          '<span class="n">' + (w.n < 10 ? "0" + w.n : w.n) + "</span>" +
          "<span>" + esc(w.title) + "</span>" +
          (complete ? '<span class="dot" aria-label="complete"></span>' : "") +
        "</a></li>";
      }).join("") +
      "</ol>" +
      '<div class="side-foot">' +
        '<div class="bar small"><span id="week-bar" style="width:' + p.pct + '%"></span></div>' +
        '<div style="margin-top:8px" id="week-count">' + p.done + " of " + p.total + " done</div>" +
        '<div style="margin-top:10px"><a href="project.html">Project guide</a></div>' +
      "</div>" +
    "</aside>";

    var lessons = week.lessons.length
      ? '<section class="panel"><div class="panel-head"><h2>Watch and read</h2>' +
        '<span class="hint">' + week.lessons.length + " items</span></div>" +
        '<ul class="lesson-list">' + week.lessons.map(function (l) { return lessonItem(l, week); }).join("") + "</ul></section>"
      : "";

    var steps = '<section class="panel"><div class="panel-head"><h2>Step by step</h2>' +
      '<span class="hint">' + week.steps.length + " steps</span></div>" +
      '<ol class="steps">' +
      week.steps.map(function (s, i) {
        var key = "w" + week.n + "-s" + i;
        var code = s.code
          ? '<pre><button class="copy" type="button" data-copy>Copy</button><code>' + esc(s.code) + "</code></pre>"
          : "";
        return '<li class="step' + (state[key] ? " is-done" : "") + '">' +
          '<div class="step-check">' + checkbox(key, "Done: " + s.title) + "</div>" +
          "<h3>" + esc(s.title) + "</h3>" +
          '<div class="body">' + s.body + code + "</div>" +
        "</li>";
      }).join("") +
      "</ol></section>";

    var homework = "";
    if (week.homework) {
      homework = '<section class="panel"><div class="panel-head"><h2>Homework</h2></div>' +
        '<div class="homework">' +
          '<div class="top"><h3>' + esc(week.homework.title) + "</h3>" +
            '<span class="badge">Submit</span></div>' +
          "<p>" + esc(week.homework.note) + "</p>" +
          '<ul>' + week.homework.tasks.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
          '<p style="margin-top:14px"><a class="btn btn-primary" href="' + esc(week.homework.url) +
            '" target="_blank" rel="noopener">Open the homework</a></p>' +
        "</div></section>";
    }

    var done = '<section class="panel"><div class="panel-head"><h2>You are done when</h2>' +
      '<span class="hint">tick each line</span></div>' +
      '<ul class="done-list">' +
      week.done.map(function (d, i) {
        var key = "w" + week.n + "-d" + i;
        return '<li class="' + (state[key] ? "is-done" : "") + '">' +
          checkbox(key, d) + '<span class="dtext">' + esc(d) + "</span></li>";
      }).join("") +
      "</ul></section>";

    var nav = '<nav class="week-nav" aria-label="Week navigation">' +
      (prev
        ? '<a href="week.html?w=' + prev.n + '"><span class="dir">Previous</span><span class="t">Week ' + prev.n + ": " + esc(prev.title) + "</span></a>"
        : '<a href="index.html"><span class="dir">Back</span><span class="t">The full plan</span></a>') +
      (next
        ? '<a class="next" href="week.html?w=' + next.n + '"><span class="dir">Next</span><span class="t">Week ' + next.n + ": " + esc(next.title) + "</span></a>"
        : '<a class="next" href="project.html"><span class="dir">Next</span><span class="t">Project guide</span></a>') +
      "</nav>";

    var practice = renderPractice(week);

    var main = '<article class="week-main">' +
      '<header class="week-head">' +
        '<div class="croutons">' + esc(week.phase) + " · Week " + week.n + " of 12</div>" +
        "<h1>" + esc(week.title) + "</h1>" +
        '<div class="meta">' +
          '<span class="chip"><b>' + esc(week.module) + "</b></span>" +
          '<span class="chip">Time: <b>' + esc(week.hours) + "</b></span>" +
          '<a class="chip" href="' + esc(COURSE.repo) + '" target="_blank" rel="noopener">Course repository</a>' +
        "</div>" +
        '<div class="week-goal"><span class="label">This week</span>' + esc(week.goal) + "</div>" +
        "<p style=\"margin-top:16px;font-size:0.94rem\">" + esc(week.intro) + "</p>" +
      "</header>" +
      lessons + steps + practice + homework + done + nav +
    "</article>";

    host.innerHTML = side + main;
    bindCheckboxes();
    bindCopies();
  }

  function bindCheckboxes() {
    document.querySelectorAll("input[data-key]").forEach(function (box) {
      box.addEventListener("change", function () {
        var key = box.getAttribute("data-key");
        if (box.checked) state[key] = true;
        else delete state[key];
        saveState();

        var item = box.closest(".step, .done-list li");
        if (item) item.classList.toggle("is-done", box.checked);

        var week = weekFromQuery();
        if (week) {
          var p = weekProgress(week);
          setBar(document.getElementById("week-bar"), p.pct);
          var count = document.getElementById("week-count");
          if (count) count.textContent = p.done + " of " + p.total + " done";
        }
      });
    });
  }

  function bindCopies() {
    document.querySelectorAll("button[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var code = btn.parentElement.querySelector("code");
        if (!code) return;
        var text = code.textContent;
        var done = function () {
          btn.textContent = "Copied";
          window.setTimeout(function () { btn.textContent = "Copy"; }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () {});
        } else {
          var range = document.createRange();
          range.selectNodeContents(code);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          try { document.execCommand("copy"); done(); } catch (e) {}
        }
      });
    });
  }

  /* ---------------- project page checklists ---------------- */

  function bindProject() {
    var host = document.getElementById("project-checklists");
    if (!host) return;
    bindCheckboxes();
  }

  function init() {
    renderIndex();
    renderWeek();
    bindProject();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
