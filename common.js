var ForgeCommon = (function () {
  function initCountUpStats() {
    var counters = document.querySelectorAll(".fp-count-up");
    if (!counters.length) return;

    function formatNumber(value, decimals) {
      if (decimals > 0) return value.toFixed(decimals);
      return Math.floor(value).toLocaleString("en-AU");
    }

    function runCounter(counter) {
      if (counter.dataset.counted === "true") return;
      counter.dataset.counted = "true";

      var target = Number(counter.dataset.count || 0);
      var prefix = counter.dataset.prefix || "";
      var suffix = counter.dataset.suffix || "";
      var decimals = Number(counter.dataset.decimals || 0);
      var duration = 3000;
      var startTime = performance.now();

      function tick(now) {
        var progress = Math.min((now - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var current = target * eased;

        counter.textContent =
          prefix + formatNumber(current, decimals) + suffix;

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          counter.textContent =
            prefix + formatNumber(target, decimals) + suffix;
        }
      }

      requestAnimationFrame(tick);
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach(function (counter) {
      observer.observe(counter);
    });
  }

  /* REVEAL ANIMATIONS */

  function initRevealElements(container) {
    var elements = Array.from(
      container.querySelectorAll("[data-about-reveal]")
    );

    if (!elements.length) return;

    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      elements.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px" }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* SMOOTH SCROLL */

  function bindScrollButtons(container) {
    container.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-scroll-target]");
      if (!trigger) return;

      var targetId = trigger.dataset.scrollTarget;
      var target = document.getElementById(targetId);
      if (!target) return;

      event.preventDefault();

      var headerOffset = 90;
      var targetTop =
        target.getBoundingClientRect().top +
        window.scrollY -
        headerOffset;

      window.scrollTo({ top: targetTop, behavior: "smooth" });
    });
  }

  /* PUBLIC API */

  return {
    initCountUpStats: initCountUpStats,
    initRevealElements: initRevealElements,
    bindScrollButtons: bindScrollButtons,
  };
})();
