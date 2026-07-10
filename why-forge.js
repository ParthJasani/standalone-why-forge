(function () {
  function initMerchantRunCalculator(page) {
    var calculator = page.querySelector("[data-merchant-calculator]");
    if (!calculator || calculator.dataset.calculatorBound === "true") return;

    calculator.dataset.calculatorBound = "true";

    var inputs = {
      runs: calculator.querySelector("[data-calc-runs]"),
      hoursPerRun: calculator.querySelector("[data-calc-hours-per-run]"),
      weeks: calculator.querySelector("[data-calc-weeks]"),
      rate: calculator.querySelector("[data-calc-rate]"),
      fuel: calculator.querySelector("[data-calc-fuel]"),
    };

    var outputs = {
      hours: calculator.querySelector("[data-calc-hours]"),
      billable: calculator.querySelector("[data-calc-billable]"),
      fuel: calculator.querySelector("[data-calc-fuel-result]"),
      total: calculator.querySelector("[data-calc-total]"),
    };

    var resetButton = calculator.querySelector("[data-calc-reset]");

    var defaults = {
      runs: 5,
      hoursPerRun: 1,
      weeks: 47,
      rate: 88,
      fuel: 5,
    };

    var currencyFormatter = new Intl.NumberFormat("en-AU", {
      style: "currency",
      currency: "AUD",
      maximumFractionDigits: 0,
    });

    var numberFormatter = new Intl.NumberFormat("en-AU", {
      maximumFractionDigits: 2,
    });

    function clamp(value, min, max) {
      return Math.min(Math.max(value, min), max);
    }

    function readInput(input, fallback) {
      if (!input) return fallback || 0;

      var parsedValue = Number.parseFloat(input.value);
      if (!Number.isFinite(parsedValue)) return fallback || 0;

      var parsedMinimum = Number.parseFloat(input.min);
      var parsedMaximum = Number.parseFloat(input.max);

      var minimum = Number.isFinite(parsedMinimum) ? parsedMinimum : 0;
      var maximum = Number.isFinite(parsedMaximum)
        ? parsedMaximum
        : Number.MAX_SAFE_INTEGER;

      return clamp(parsedValue, minimum, maximum);
    }

    function updateCalculator() {
      var runsPerWeek = readInput(inputs.runs);
      var hoursPerRun = readInput(inputs.hoursPerRun);
      var workingWeeks = readInput(inputs.weeks);
      var hourlyRate = readInput(inputs.rate);
      var fuelPerRun = readInput(inputs.fuel);

      var annualRuns = runsPerWeek * workingWeeks;
      var hoursLost = annualRuns * hoursPerRun;
      var billableTimeCost = hoursLost * hourlyRate;
      var fuelCost = annualRuns * fuelPerRun;
      var annualCost = billableTimeCost + fuelCost;

      if (outputs.hours) {
        outputs.hours.textContent =
          numberFormatter.format(hoursLost) + " hrs";
      }

      if (outputs.billable) {
        outputs.billable.textContent =
          currencyFormatter.format(billableTimeCost);
      }

      if (outputs.fuel) {
        outputs.fuel.textContent = currencyFormatter.format(fuelCost);
      }

      if (outputs.total) {
        outputs.total.textContent = currencyFormatter.format(annualCost);
      }
    }

    calculator.addEventListener("input", function (event) {
      if (!event.target.matches("[data-calc-input]")) return;
      updateCalculator();
    });

    calculator.addEventListener("change", function (event) {
      var input = event.target.closest("[data-calc-input]");
      if (!input) return;

      var value = readInput(input);
      input.value = String(value);
      updateCalculator();
    });

    if (resetButton) {
      resetButton.addEventListener("click", function () {
        Object.entries(defaults).forEach(function (entry) {
          if (inputs[entry[0]]) {
            inputs[entry[0]].value = String(entry[1]);
          }
        });
        updateCalculator();
      });
    }

    updateCalculator();
  }

  function initHeroTicker() {
    var ticker = document.getElementById("fp-hero-ticker");
    if (!ticker) return;

    var values = ["$20K", "235 Hours"];
    var current = 0;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      ticker.textContent = values[0];
      return;
    }

    var inner = document.createElement("span");
    inner.className = "fp-ticker-inner";
    inner.textContent = values[0];

    var next = document.createElement("span");
    next.className = "fp-ticker-next";
    next.textContent = values[1];

    ticker.textContent = "";
    ticker.appendChild(inner);
    ticker.appendChild(next);

    var tmp = document.createElement("span");
    tmp.style.cssText =
      "display:block;position:absolute;visibility:hidden;white-space:nowrap;";
    ticker.appendChild(tmp);

    var maxW = 0;
    var lineH = 0;

    values.forEach(function (value) {
      tmp.textContent = value;
      maxW = Math.max(maxW, tmp.getBoundingClientRect().width);
      lineH = Math.max(lineH, tmp.getBoundingClientRect().height);
    });

    ticker.removeChild(tmp);

    ticker.style.width = Math.ceil(maxW) + "px";
    ticker.style.height = Math.ceil(lineH) + "px";

    inner.style.transform = "translateY(0)";
    next.style.transform = "translateY(105%)";

    var HOLD = 3000;
    var ROLL = 320;

    function roll() {
      var nextIndex = (current + 1) % values.length;

      next.textContent = values[nextIndex];
      next.style.transition = "none";
      next.style.transform = "translateY(105%)";

      void ticker.offsetHeight;

      var transition =
        "transform " + ROLL + "ms cubic-bezier(0.4, 0, 0.2, 1)";

      inner.style.transition = transition;
      next.style.transition = transition;

      inner.style.transform = "translateY(-105%)";
      next.style.transform = "translateY(0)";

      setTimeout(function () {
        inner.style.transition = "none";
        inner.textContent = values[nextIndex];
        inner.style.transform = "translateY(0)";

        next.style.transition = "none";
        next.style.transform = "translateY(105%)";

        current = nextIndex;
      }, ROLL + 32);
    }

    setInterval(roll, HOLD);
  }

  /* ---- VOUCHER TILT ----*/

  function initTechVoucherTilt(page) {
    var wrappers = Array.from(
      page.querySelectorAll("[data-voucher-tilt]")
    );

    if (!wrappers.length) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    wrappers.forEach(function (wrapper) {
      if (wrapper.dataset.voucherTiltBound === "true") return;

      var card = wrapper.querySelector(".fp-tech-voucher");
      if (!card) return;

      wrapper.dataset.voucherTiltBound = "true";

      wrapper.addEventListener("mousemove", function (event) {
        var rect = wrapper.getBoundingClientRect();
        var x = event.clientX - rect.left;
        var y = event.clientY - rect.top;

        var rotateY = (x / rect.width - 0.5) * 9;
        var rotateX = (y / rect.height - 0.5) * -9;

        card.style.transform =
          "rotateX(" +
          rotateX +
          "deg) rotateY(" +
          rotateY +
          "deg) translateY(-4px)";
      });

      wrapper.addEventListener("mouseleave", function () {
        card.style.transform =
          "rotateX(0deg) rotateY(0deg) translateY(0)";
      });
    });
  }

  function initPage() {
    var page = document.querySelector(".fp-about-page");
    if (!page) return;

    // Common utilities
    ForgeCommon.bindScrollButtons(page);
    ForgeCommon.initRevealElements(page);
    ForgeCommon.initCountUpStats();

    // Page-specific
    initMerchantRunCalculator(page);
    initHeroTicker();
    initTechVoucherTilt(page);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPage);
  } else {
    initPage();
  }
})();
