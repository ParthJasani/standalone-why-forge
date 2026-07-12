(function () {
  /* HERO CAROUSEL */

  function initHeroCarousel() {
    var track = document.querySelector("#carouselTrack");
    var slides = document.querySelectorAll(".fp-slide");
    var dots = document.querySelectorAll(".fp-dot");
    var prevBtn = document.querySelector("#prevBtn");
    var nextBtn = document.querySelector("#nextBtn");

    if (!track || slides.length === 0) return;

    var currentSlide = 0;
    var totalSlides = slides.length;
    var carouselTimer = null;

    function goToSlide(index) {
      currentSlide = (index + totalSlides) % totalSlides;
      track.style.transform = "translateX(-" + currentSlide * 100 + "%)";

      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("active", dotIndex === currentSlide);
      });
    }

    function nextSlide() {
      goToSlide(currentSlide + 1);
    }

    function resetTimer() {
      if (carouselTimer) clearInterval(carouselTimer);
      carouselTimer = setInterval(nextSlide, 5000);
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        nextSlide();
        resetTimer();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goToSlide(currentSlide - 1);
        resetTimer();
      });
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener("click", function () {
        goToSlide(index);
        resetTimer();
      });
    });

    goToSlide(0);
    resetTimer();
  }

  /* === MORE FROM FORGE SLIDER == */

  function initMoreFromForgeSlider() {
    var morePages = document.getElementById("morePages");
    var morePagination = document.getElementById("morePagination");

    if (!morePages) return;

    var pages = morePages.querySelectorAll(".fp-more-page");
    var pageCount = pages.length;
    if (pageCount <= 1) return;

    var currentPage = 0;
    var isDragging = false;
    var dragStartX = 0;
    var touchStartX = 0;
    var sliderTimer = null;

    function goToPage(pageNumber) {
      currentPage = ((pageNumber % pageCount) + pageCount) % pageCount;
      morePages.style.transform =
        "translateX(-" + currentPage * 100 + "%)";

      if (morePagination) {
        var dashes = morePagination.querySelectorAll(".fp-more-dash");
        dashes.forEach(function (dash, index) {
          dash.classList.toggle("active", index === currentPage);
        });
      }
    }

    function stopAuto() {
      if (sliderTimer) clearInterval(sliderTimer);
      sliderTimer = null;
    }

    function startAuto() {
      stopAuto();
      sliderTimer = setInterval(function () {
        goToPage(currentPage + 1);
      }, 5000);
    }

    // Build pagination dashes
    if (morePagination) {
      morePagination.innerHTML = "";

      for (var i = 0; i < pageCount; i++) {
        var dash = document.createElement("button");
        dash.className = "fp-more-dash" + (i === 0 ? " active" : "");
        dash.type = "button";
        dash.setAttribute(
          "aria-label",
          "More from Forge page " + (i + 1)
        );

        (function (index) {
          dash.addEventListener("click", function () {
            stopAuto();
            goToPage(index);
            startAuto();
          });
        })(i);

        morePagination.appendChild(dash);
      }
    }

    // Mouse drag support
    morePages.addEventListener("mousedown", function (event) {
      isDragging = true;
      dragStartX = event.pageX;
      morePages.classList.add("dragging");
      stopAuto();
      event.preventDefault();
    });

    window.addEventListener("mouseup", function (event) {
      if (!isDragging) return;

      isDragging = false;
      morePages.classList.remove("dragging");

      var diff = dragStartX - event.pageX;
      if (Math.abs(diff) > 60) {
        goToPage(currentPage + (diff > 0 ? 1 : -1));
      }
      startAuto();
    });

    morePages.addEventListener("mousemove", function (event) {
      if (isDragging) event.preventDefault();
    });

    // Touch support
    morePages.addEventListener(
      "touchstart",
      function (event) {
        touchStartX = event.touches[0].clientX;
        stopAuto();
      },
      { passive: true }
    );

    morePages.addEventListener(
      "touchend",
      function (event) {
        var diff = touchStartX - event.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
          goToPage(currentPage + (diff > 0 ? 1 : -1));
        }
        startAuto();
      },
      { passive: true }
    );

    goToPage(0);
    startAuto();
  }

  /* INIT PAGE   */

  function initPage() {
    var page = document.querySelector(".fp-home-guest");
    if (!page) return;

    // Common utilities
    ForgeCommon.initRevealElements(page);
    ForgeCommon.initCountUpStats();

    // Page-specific
    initHeroCarousel();
    initMoreFromForgeSlider();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPage);
  } else {
    initPage();
  }
})();
