(function () {
  var section = document.getElementById("situation");
  if (!section) return;

  var tabs = Array.prototype.slice.call(section.querySelectorAll('[role="tab"]'));
  if (!tabs.length) return;

  var panelsRoot = section.querySelector(".panels");
  var animReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var animating = false;
  var PANEL_MS = 350;

  function panelFor(tab) {
    return document.getElementById(tab.getAttribute("aria-controls"));
  }

  function activeTab() {
    return tabs.find(function (t) {
      return t.getAttribute("aria-selected") === "true";
    });
  }

  function setTabsState(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
  }

  function syncPanelHeight(panel) {
    if (!panelsRoot || !panel) return;
    panelsRoot.style.height = panel.offsetHeight + "px";
  }

  function resetPanelClasses(panel) {
    if (!panel) return;
    panel.classList.remove("panel--stacked", "panel--exiting", "panel--entering", "panel--shown");
  }

  function instantSelect(tab, focus) {
    setTabsState(tab);
    tabs.forEach(function (t) {
      var panel = panelFor(t);
      if (!panel) return;
      var on = t === tab;
      panel.hidden = !on;
      resetPanelClasses(panel);
      if (on) panel.classList.add("panel--shown");
    });
    syncPanelHeight(panelFor(tab));
    if (focus) tab.focus();
  }

  function select(tab, focus) {
    if (tab.getAttribute("aria-selected") === "true") return;

    var current = activeTab();
    var currentPanel = current ? panelFor(current) : null;
    var nextPanel = panelFor(tab);

    if (animReduced || !currentPanel || !nextPanel || currentPanel === nextPanel) {
      instantSelect(tab, focus);
      return;
    }

    if (animating) {
      instantSelect(tab, focus);
      return;
    }

    animating = true;
    var startHeight = currentPanel.offsetHeight;
    if (panelsRoot) panelsRoot.style.height = startHeight + "px";

    nextPanel.hidden = false;
    resetPanelClasses(currentPanel);
    resetPanelClasses(nextPanel);
    currentPanel.classList.add("panel--stacked", "panel--shown");
    nextPanel.classList.add("panel--stacked", "panel--entering");

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var endHeight = nextPanel.offsetHeight;
        currentPanel.classList.add("panel--exiting");
        nextPanel.classList.remove("panel--entering");
        nextPanel.classList.add("panel--shown");
        if (panelsRoot) panelsRoot.style.height = Math.max(startHeight, endHeight) + "px";
      });
    });

    window.setTimeout(function () {
      setTabsState(tab);
      currentPanel.hidden = true;
      resetPanelClasses(currentPanel);
      nextPanel.classList.remove("panel--stacked");
      nextPanel.classList.add("panel--shown");
      syncPanelHeight(nextPanel);
      animating = false;
      if (focus) tab.focus();
    }, PANEL_MS + 40);
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      select(tab, false);
    });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        select(next, true);
      }
    });
  });

  var initial = activeTab() || tabs[0];
  if (initial) instantSelect(initial, false);

  window.addEventListener("resize", function () {
    var tab = activeTab();
    if (tab) syncPanelHeight(panelFor(tab));
  });
})();

(function () {
  var section = document.getElementById("situation");
  if (!section) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    section.classList.add("situation--in-view");
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          section.classList.add("situation--in-view");
          observer.disconnect();
        }
      });
    },
    { root: null, threshold: 0.12, rootMargin: "-80px" }
  );

  observer.observe(section);
})();

(function () {
  var TG_USER = "tyshkos";

  var form = document.getElementById("builder");
  var msg = document.getElementById("msg");
  var note = document.getElementById("note");
  var tg = document.getElementById("tg");
  var copy = document.getElementById("copy");
  var copyLabel = document.getElementById("copy-label");
  if (!form || !msg) return;

  function checked(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function build() {
    var text = "Здравствуйте, Светлана! Формат: " + checked("format") + ". Задача: " + checked("task") + ".";
    var extra = note.value.trim().replace(/[.!?…]+$/, "");
    if (extra) text += " " + extra.charAt(0).toUpperCase() + extra.slice(1) + ".";
    text += " Подскажите, когда удобно сориентироваться по объёму и стоимости?";
    return text;
  }

  function link() {
    var q = encodeURIComponent(msg.value);
    tg.href = TG_USER
      ? "https://t.me/" + TG_USER + "?text=" + q
      : "https://t.me/share/url?url=%20&text=" + q;
  }

  function refresh() {
    msg.value = build();
    link();
  }

  form.addEventListener("change", refresh);
  note.addEventListener("input", refresh);
  msg.addEventListener("input", link);

  var timer;
  copy.addEventListener("click", function () {
    function done() {
      copyLabel.textContent = "Скопировано";
      clearTimeout(timer);
      timer = setTimeout(function () {
        copyLabel.textContent = "Скопировать текст";
      }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg.value).then(done, function () {
        msg.select();
        if (document.execCommand("copy")) done();
      });
    } else {
      msg.select();
      if (document.execCommand("copy")) done();
    }
  });

  refresh();
})();

(function () {
  var section = document.getElementById("start");
  if (!section) return;

  var buttons = Array.prototype.slice.call(section.querySelectorAll(".step__btn"));
  if (!buttons.length) return;

  var builder = section.querySelector(".builder");
  var viewsRoot = section.querySelector(".builder__views");
  var leftStage = section.querySelector("#builder-stage-left");
  var rightStage = section.querySelector("#builder-stage-right");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var animating = false;
  var SWAP_MS = 350;

  function activeBtn() {
    return buttons.find(function (b) {
      return b.getAttribute("aria-expanded") === "true";
    });
  }

  function setViews(stepId) {
    section.querySelectorAll(".builder__views .builder__view").forEach(function (el) {
      el.hidden = el.id !== stepId;
    });
    syncViewsHeight();
  }

  function setButtons(btn) {
    buttons.forEach(function (b) {
      var on = b === btn;
      b.setAttribute("aria-expanded", on ? "true" : "false");
    });
  }

  function syncViewsHeight() {
    if (!viewsRoot) return;
    var visible = viewsRoot.querySelector(".builder__view:not([hidden])");
    if (!visible) return;
    viewsRoot.style.height = visible.offsetHeight + "px";
  }

  function syncBuilderHeight() {
    if (!builder) return;
    builder.style.height = builder.scrollHeight + "px";
  }

  function showStages() {
    if (leftStage) {
      leftStage.classList.remove("is-exiting", "is-entering");
      leftStage.classList.add("is-shown");
    }
    if (rightStage) {
      rightStage.classList.remove("is-exiting", "is-entering");
      rightStage.classList.add("is-shown");
    }
  }

  function selectStep(btn) {
    if (btn.getAttribute("aria-expanded") === "true") return;

    var stepId = btn.getAttribute("aria-controls");

    if (reduced || animating) {
      setButtons(btn);
      setViews(stepId);
      showStages();
      syncBuilderHeight();
      return;
    }

    animating = true;
    var startH = builder ? builder.offsetHeight : 0;
    if (builder) builder.style.height = startH + "px";

    if (leftStage) {
      leftStage.classList.remove("is-entering", "is-shown");
      leftStage.classList.add("is-exiting");
    }
    if (rightStage) {
      rightStage.classList.remove("is-entering", "is-shown");
      rightStage.classList.add("is-exiting");
    }

    window.setTimeout(function () {
      setButtons(btn);
      setViews(stepId);

      if (leftStage) {
        leftStage.classList.remove("is-exiting");
        leftStage.classList.add("is-entering");
      }
      if (rightStage) {
        rightStage.classList.remove("is-exiting");
        rightStage.classList.add("is-entering");
      }

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          syncViewsHeight();
          if (builder) builder.style.height = builder.scrollHeight + "px";
          if (leftStage) {
            leftStage.classList.remove("is-entering");
            leftStage.classList.add("is-shown");
          }
          if (rightStage) {
            rightStage.classList.remove("is-entering");
            rightStage.classList.add("is-shown");
          }
        });
      });

      window.setTimeout(function () {
        if (builder) builder.style.height = "auto";
        animating = false;
      }, SWAP_MS + 60);
    }, SWAP_MS);
  }

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectStep(btn);
    });
  });

  var initial = activeBtn() || buttons[0];
  if (initial) {
    setButtons(initial);
    setViews(initial.getAttribute("aria-controls"));
  }
  showStages();
  syncViewsHeight();

  window.addEventListener("resize", function () {
    syncViewsHeight();
    if (builder) builder.style.height = "auto";
  });
})();

(function () {
  var section = document.getElementById("start");
  if (!section) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    section.classList.add("start--in-view");
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          section.classList.add("start--in-view");
          observer.disconnect();
        }
      });
    },
    { root: null, threshold: 0.12, rootMargin: "-80px" }
  );

  observer.observe(section);
})();

(function () {
  var section = document.getElementById("principles");
  if (!section) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    section.classList.add("principles--in-view");
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          section.classList.add("principles--in-view");
          observer.disconnect();
        }
      });
    },
    { root: null, threshold: 0.15, rootMargin: "-80px" }
  );

  observer.observe(section);
})();

(function () {
  var section = document.getElementById("faq");
  if (!section) return;

  var items = Array.prototype.slice.call(section.querySelectorAll("[data-faq-item]"));

  function closeItem(item) {
    if (!item) return;
    var btn = item.querySelector(".qa__q");
    item.classList.remove("is-open");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function openItem(item) {
    if (!item) return;
    var btn = item.querySelector(".qa__q");
    item.classList.add("is-open");
    if (btn) btn.setAttribute("aria-expanded", "true");
  }

  function setOpen(target) {
    items.forEach(function (item) {
      if (item === target) openItem(item);
      else closeItem(item);
    });
  }

  items.forEach(function (item) {
    var btn = item.querySelector(".qa__q");
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (item.classList.contains("is-open")) {
        closeItem(item);
        return;
      }
      setOpen(item);
    });
  });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    section.classList.add("faq--in-view");
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          section.classList.add("faq--in-view");
          observer.disconnect();
        }
      });
    },
    { root: null, threshold: 0.12, rootMargin: "-80px" }
  );

  observer.observe(section);
})();

(function () {
  var footer = document.getElementById("contacts");
  if (!footer) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    footer.classList.add("footer--in-view");
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          footer.classList.add("footer--in-view");
          observer.disconnect();
        }
      });
    },
    { root: null, threshold: 0.12, rootMargin: "-80px" }
  );

  observer.observe(footer);
})();