// Wait for the page to fully load before running any code
document.addEventListener("DOMContentLoaded", function() {


  /* ============================================================
     1. ACTIVE NAVBAR LINK ON SCROLL
     How it works:
     - We get all sections on the page
     - We watch each section using IntersectionObserver
     - When a section appears on screen, we highlight its nav link
  ============================================================ */

  // Get all sections that have an id
  let sections = document.querySelectorAll("main section[id]");

  // Get all nav links that start with #
  let navLinks = document.querySelectorAll(".nav-links a[href^='#']");

  // This function highlights the correct nav link
  function setActiveLink(sectionId) {
    let i;
    for (i = 0; i < navLinks.length; i++) {
      let link = navLinks[i];
      let linkHref = link.getAttribute("href");

      if (linkHref === "#" + sectionId) {
        // This is the active link - make it colored
        link.classList.add("text-primary", "font-bold");
        link.classList.remove("text-slate-600", "dark:text-slate-300");
      } else {
        // This is not active - make it normal
        link.classList.remove("text-primary", "font-bold");
        link.classList.add("text-slate-600", "dark:text-slate-300");
      }
    }
  }

  // Create an observer that watches when sections enter the screen
  let scrollObserver = new IntersectionObserver(function(entries) {
    let i;
    for (i = 0; i < entries.length; i++) {
      let entry = entries[i];
      if (entry.isIntersecting) {
        // This section is visible - set its link as active
        setActiveLink(entry.target.id);
      }
    }
  }, {
    rootMargin: "-30% 0px -60% 0px"
  });

  // Start watching each section
  let s;
  for (s = 0; s < sections.length; s++) {
    scrollObserver.observe(sections[s]);
  }

  // Smooth scroll when clicking nav links
  let n;
  for (n = 0; n < navLinks.length; n++) {
    navLinks[n].addEventListener("click", function(event) {
      let href = this.getAttribute("href");
      let targetSection = document.querySelector(href);
      if (targetSection) {
        event.preventDefault();
        targetSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  }


  /* ============================================================
     2. DARK / LIGHT THEME TOGGLE
     How it works:
     - Adding class "dark" to <html> = dark mode
     - Removing class "dark" from <html> = light mode
     - We save the choice in localStorage so it is remembered
  ============================================================ */

  let themeToggleButton = document.getElementById("theme-toggle-button");
  let htmlElement = document.documentElement;

  // Load the saved theme when the page opens
  let savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    htmlElement.classList.remove("dark");
  } else {
    // Default is dark mode
    htmlElement.classList.add("dark");
  }

  // When the toggle button is clicked
  if (themeToggleButton) {
    themeToggleButton.addEventListener("click", function() {
      if (htmlElement.classList.contains("dark")) {
        // Switch to light mode
        htmlElement.classList.remove("dark");
        localStorage.setItem("theme", "light");
        themeToggleButton.setAttribute("aria-pressed", "false");
      } else {
        // Switch to dark mode
        htmlElement.classList.add("dark");
        localStorage.setItem("theme", "dark");
        themeToggleButton.setAttribute("aria-pressed", "true");
      }
    });
  }


  /* ============================================================
     3. PORTFOLIO FILTER TABS (no Bootstrap)
     How it works:
     - Each filter button has data-filter (example: "web", "app")
     - Each portfolio card has data-category (example: "web", "app")
     - When a button is clicked, we show cards that match and hide others
  ============================================================ */

  let filterButtons = document.querySelectorAll(".portfolio-filter");
  let portfolioItems = document.querySelectorAll(".portfolio-item");

  function applyFilter(selectedFilter) {
    let i;
    for (i = 0; i < portfolioItems.length; i++) {
      let item = portfolioItems[i];
      let itemCategory = item.getAttribute("data-category");

      if (selectedFilter === "all" || itemCategory === selectedFilter) {
        // Show this item
        item.style.display = "";
      } else {
        // Hide this item
        item.style.display = "none";
      }
    }
  }

  function updateFilterButtons(clickedButton) {
    let i;
    for (i = 0; i < filterButtons.length; i++) {
      let btn = filterButtons[i];

      // Remove active styles from all buttons
      btn.classList.remove("bg-linear-to-r", "from-primary", "to-secondary", "text-white", "shadow-lg");
      btn.classList.add("bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300", "border", "border-slate-300", "dark:border-slate-700");
      btn.setAttribute("aria-pressed", "false");
    }

    // Add active styles to the clicked button only
    clickedButton.classList.add("bg-linear-to-r", "from-primary", "to-secondary", "text-white", "shadow-lg");
    clickedButton.classList.remove("bg-white", "dark:bg-slate-800", "text-slate-600", "dark:text-slate-300", "border", "border-slate-300", "dark:border-slate-700");
    clickedButton.setAttribute("aria-pressed", "true");
  }

  // Add click event to each filter button
  let f;
  for (f = 0; f < filterButtons.length; f++) {
    filterButtons[f].addEventListener("click", function() {
      let selectedFilter = this.getAttribute("data-filter");
      updateFilterButtons(this);
      applyFilter(selectedFilter);
    });
  }


  /* ============================================================
     4. TESTIMONIALS CAROUSEL (no Bootstrap)
     How it works:
     - All cards sit in one row (flexbox)
     - We move the row left/right using translateX
     - We show 3 cards on desktop, 2 on tablet, 1 on mobile
     - Auto-plays every 4 seconds
  ============================================================ */

  let carousel = document.getElementById("testimonials-carousel");
  let prevButton = document.getElementById("prev-testimonial");
  let nextButton = document.getElementById("next-testimonial");
  let indicators = document.querySelectorAll(".carousel-indicator");
  let autoplayInterval = null;
  let currentSlide = 0;

  if (carousel) {
    let cards = carousel.querySelectorAll(".testimonial-card");
    let totalCards = cards.length;

    // How many cards are visible at once
    function getVisibleCards() {
      if (window.innerWidth >= 1024) {
        return 3;
      } else if (window.innerWidth >= 640) {
        return 2;
      } else {
        return 1;
      }
    }

    // Maximum index we can go to
    function getMaxSlide() {
      return totalCards - getVisibleCards();
    }

    // Move the carousel to a specific index
    function goToSlide(index) {
      let maxSlide = getMaxSlide();

      // Make sure index stays in range
      if (index < 0) {
        index = 0;
      }
      if (index > maxSlide) {
        index = maxSlide;
      }

      currentSlide = index;

      // Calculate how much to move (as a percentage)
      let visibleCards = getVisibleCards();
      let movePercent = -(currentSlide * (100 / visibleCards));
      carousel.style.transform = "translateX(" + movePercent + "%)";

      // Update the indicator dots
      let i;
      for (i = 0; i < indicators.length; i++) {
        indicators[i].classList.remove("bg-accent", "w-6");
        indicators[i].classList.add("bg-slate-400", "dark:bg-slate-600");
        indicators[i].setAttribute("aria-selected", "false");
      }

      // Highlight the active dot (only if dot exists)
      if (indicators[currentSlide]) {
        indicators[currentSlide].classList.add("bg-accent", "w-6");
        indicators[currentSlide].classList.remove("bg-slate-400", "dark:bg-slate-600");
        indicators[currentSlide].setAttribute("aria-selected", "true");
      }
    }

    // Go to the next slide
    function goNext() {
      if (currentSlide >= getMaxSlide()) {
        goToSlide(0); // Go back to start
      } else {
        goToSlide(currentSlide + 1);
      }
    }

    // Go to the previous slide
    function goPrev() {
      if (currentSlide <= 0) {
        goToSlide(getMaxSlide()); // Go to end
      } else {
        goToSlide(currentSlide - 1);
      }
    }

    // Start auto playing
    function startAutoplay() {
      stopAutoplay();
      autoplayInterval = setInterval(function() {
        goNext();
      }, 4000);
    }

    // Stop auto playing
    function stopAutoplay() {
      if (autoplayInterval) {
        clearInterval(autoplayInterval);
      }
    }

    // Next button click
    if (nextButton) {
      nextButton.addEventListener("click", function() {
        goNext();
        startAutoplay();
      });
    }

    // Previous button click
    if (prevButton) {
      prevButton.addEventListener("click", function() {
        goPrev();
        startAutoplay();
      });
    }

    // Indicator dots click
    let d;
    for (d = 0; d < indicators.length; d++) {
      indicators[d].addEventListener("click", function() {
        let index = parseInt(this.getAttribute("data-index"));
        goToSlide(index);
        startAutoplay();
      });
    }

    // Pause autoplay when mouse is over the carousel
    let carouselWrapper = carousel.closest(".relative");
    if (carouselWrapper) {
      carouselWrapper.addEventListener("mouseenter", function() {
        stopAutoplay();
      });
      carouselWrapper.addEventListener("mouseleave", function() {
        startAutoplay();
      });
    }

    // Touch swipe support for mobile
    let touchStartX = 0;

    carousel.addEventListener("touchstart", function(event) {
      touchStartX = event.changedTouches[0].clientX;
    });

    carousel.addEventListener("touchend", function(event) {
      let touchEndX = event.changedTouches[0].clientX;
      let difference = touchStartX - touchEndX;

      if (difference > 50) {
        // Swiped left = next
        goNext();
        startAutoplay();
      } else if (difference < -50) {
        // Swiped right = previous
        goPrev();
        startAutoplay();
      }
    });

    // When window is resized, recalculate position
    window.addEventListener("resize", function() {
      goToSlide(currentSlide);
    });

    // Start everything
    goToSlide(0);
    startAutoplay();
  }


  /* ============================================================
     5. SETTINGS SIDEBAR
     How it works:
     - Gear button is fixed on the right edge of the screen
     - When clicked, the sidebar slides in from the right
     - The gear button moves WITH the sidebar (to its left edge)
     - Font buttons change the font of the whole page
     - Color buttons change the main colors of the website
     - Reset button goes back to the default settings
  ============================================================ */

  let settingsToggle = document.getElementById("settings-toggle");
  let settingsSidebar = document.getElementById("settings-sidebar");
  let closeSettingsButton = document.getElementById("close-settings");
  let resetSettingsButton = document.getElementById("reset-settings");
  let isSidebarOpen = false;

  // Sidebar width in pixels (must match w-80 = 320px in Tailwind)
  let SIDEBAR_WIDTH = 320;

  // Add smooth transition to the gear button so it moves nicely
  if (settingsToggle) {
    settingsToggle.style.transition = "right 0.3s ease";
  }

  // Open the sidebar and move the gear button
  function openSidebar() {
    isSidebarOpen = true;

    // The sidebar has "translate-x-full" Tailwind class by default (hides it to the right)
    // We REMOVE that class to slide it into view
    // The transition-transform class on the sidebar makes it animate smoothly
    settingsSidebar.classList.remove("translate-x-full");

    settingsSidebar.setAttribute("aria-hidden", "false");

    // Move the gear button so it sits at the LEFT edge of the sidebar
    settingsToggle.style.right = SIDEBAR_WIDTH + "px";
    settingsToggle.setAttribute("aria-expanded", "true");
  }

  // Close the sidebar and move the gear button back to its original place
  function closeSidebar() {
    isSidebarOpen = false;

    // ADD the class back to slide the sidebar out again
    settingsSidebar.classList.add("translate-x-full");

    settingsSidebar.setAttribute("aria-hidden", "true");

    // Move the gear button back to the right edge of the screen
    settingsToggle.style.right = "0px";
    settingsToggle.setAttribute("aria-expanded", "false");
  }

  // Gear button click - open or close
  if (settingsToggle) {
    settingsToggle.addEventListener("click", function() {
      if (isSidebarOpen) {
        closeSidebar();
      } else {
        openSidebar();
      }
    });
  }

  // X (close) button inside the sidebar
  if (closeSettingsButton) {
    closeSettingsButton.addEventListener("click", function() {
      closeSidebar();
    });
  }

  // Close when clicking anywhere outside the sidebar
  document.addEventListener("click", function(event) {
    if (!isSidebarOpen) {
      return;
    }

    let clickedInsideSidebar = settingsSidebar.contains(event.target);
    let clickedGearButton = settingsToggle.contains(event.target);

    if (!clickedInsideSidebar && !clickedGearButton) {
      closeSidebar();
    }
  });


  /* ---- THEME COLOR SWITCHER ---- */

  // All available color themes
  let themeColors = [
    {
      name: "أزرق (افتراضي)",
      primary: "#6366f1",
      secondary: "#8b5cf6",
      accent: "#06b6d4",
      gradientStyle: "background: linear-gradient(135deg, #6366f1, #06b6d4)"
    },
    {
      name: "أخضر",
      primary: "#10b981",
      secondary: "#059669",
      accent: "#34d399",
      gradientStyle: "background: linear-gradient(135deg, #10b981, #34d399)"
    },
    {
      name: "وردي",
      primary: "#ec4899",
      secondary: "#db2777",
      accent: "#f43f5e",
      gradientStyle: "background: linear-gradient(135deg, #ec4899, #f43f5e)"
    },
    {
      name: "بنفسجي",
      primary: "#a855f7",
      secondary: "#9333ea",
      accent: "#c084fc",
      gradientStyle: "background: linear-gradient(135deg, #a855f7, #c084fc)"
    },
    {
      name: "برتقالي",
      primary: "#f97316",
      secondary: "#ea580c",
      accent: "#fb923c",
      gradientStyle: "background: linear-gradient(135deg, #f97316, #fb923c)"
    },
    {
      name: "أحمر",
      primary: "#ef4444",
      secondary: "#dc2626",
      accent: "#f87171",
      gradientStyle: "background: linear-gradient(135deg, #ef4444, #f87171)"
    },
    {
      name: "سماوي",
      primary: "#0ea5e9",
      secondary: "#0284c7",
      accent: "#38bdf8",
      gradientStyle: "background: linear-gradient(135deg, #0ea5e9, #38bdf8)"
    },
    {
      name: "ذهبي",
      primary: "#eab308",
      secondary: "#ca8a04",
      accent: "#facc15",
      gradientStyle: "background: linear-gradient(135deg, #eab308, #facc15)"
    }
  ];

  // Build the color buttons inside the sidebar
  let colorGrid = document.getElementById("theme-colors-grid");

  if (colorGrid) {
    let c;
    for (c = 0; c < themeColors.length; c++) {
      // We use IIFE (Immediately Invoked Function Expression)
      // to correctly capture the value of c for each button
      (function(colorIndex) {
        let colorData = themeColors[colorIndex];

        let button = document.createElement("button");
        button.className = "color-swatch w-14 h-14 rounded-2xl transition-all duration-300 hover:scale-110 relative border-4 border-transparent";
        button.style.cssText = colorData.gradientStyle;
        button.setAttribute("aria-label", "تغيير اللون إلى " + colorData.name);
        button.setAttribute("type", "button");
        button.setAttribute("data-color-index", colorIndex);

        // Checkmark icon inside the button (hidden by default)
        button.innerHTML = '<span class="color-check absolute inset-0 flex items-center justify-center" style="opacity:0"><i class="fa-solid fa-check text-white text-lg"></i></span>';

        button.addEventListener("click", function() {
          applyThemeColor(colorIndex);
        });

        colorGrid.appendChild(button);
      })(c);
    }
  }

  // Apply a color theme to the whole website
  function applyThemeColor(colorIndex) {
    let color = themeColors[colorIndex];
    if (!color) {
      return;
    }

    // Get or create the <style> tag we use for dynamic colors
    let styleTag = document.getElementById("dynamic-theme-colors");
    if (!styleTag) {
      styleTag = document.createElement("style");
      styleTag.id = "dynamic-theme-colors";
      document.head.appendChild(styleTag);
    }

    // Write CSS that overrides the Tailwind color classes with the new color
    styleTag.textContent =
      ".text-primary { color: " + color.primary + " !important; }" +
      ".text-secondary { color: " + color.secondary + " !important; }" +
      ".text-accent { color: " + color.accent + " !important; }" +
      ".bg-primary { background-color: " + color.primary + " !important; }" +
      ".bg-secondary { background-color: " + color.secondary + " !important; }" +
      ".bg-accent { background-color: " + color.accent + " !important; }" +
      ".border-primary { border-color: " + color.primary + " !important; }" +
      ".border-secondary { border-color: " + color.secondary + " !important; }" +
      ".border-accent { border-color: " + color.accent + " !important; }" +
      ".hover\\:bg-primary:hover { background-color: " + color.primary + " !important; }" +
      ".hover\\:text-primary:hover { color: " + color.primary + " !important; }" +
      ".hover\\:border-primary:hover { border-color: " + color.primary + " !important; }" +
      ".from-primary { --tw-gradient-from: " + color.primary + " !important; }" +
      ".to-primary { --tw-gradient-to: " + color.primary + " !important; }" +
      ".from-secondary { --tw-gradient-from: " + color.secondary + " !important; }" +
      ".to-secondary { --tw-gradient-to: " + color.secondary + " !important; }" +
      ".from-accent { --tw-gradient-from: " + color.accent + " !important; }" +
      ".to-accent { --tw-gradient-to: " + color.accent + " !important; }" +
      ".bg-primary\\/20 { background-color: " + color.primary + "33 !important; }" +
      ".bg-secondary\\/20 { background-color: " + color.secondary + "33 !important; }" +
      ".bg-accent\\/20 { background-color: " + color.accent + "33 !important; }" +
      ".shadow-primary\\/50 { box-shadow: 0 10px 25px " + color.primary + "80 !important; }";

    // Save the color choice so it is remembered next time
    localStorage.setItem("themeColorIndex", colorIndex);

    // Update which color swatch shows the checkmark
    let swatches = document.querySelectorAll(".color-swatch");
    let i;
    for (i = 0; i < swatches.length; i++) {
      let checkmark = swatches[i].querySelector(".color-check");
      let swatchIndex = parseInt(swatches[i].getAttribute("data-color-index"));

      if (swatchIndex === colorIndex) {
        // This is the active color - show white border and checkmark
        swatches[i].style.borderColor = "white";
        if (checkmark) {
          checkmark.style.opacity = "1";
        }
      } else {
        // Not active - hide border and checkmark
        swatches[i].style.borderColor = "transparent";
        if (checkmark) {
          checkmark.style.opacity = "0";
        }
      }
    }
  }


  /* ---- FONT SWITCHER ---- */

  let fontButtons = document.querySelectorAll(".font-option");

  function applyFont(fontName) {
    // Remove all font classes from body first
    document.body.classList.remove("font-tajawal", "font-cairo", "font-alexandria");

    // Add the correct font class
    if (fontName === "cairo") {
      document.body.classList.add("font-cairo");
    } else if (fontName === "alexandria") {
      document.body.classList.add("font-alexandria");
    } else {
      // Default = Tajawal
      document.body.classList.add("font-tajawal");
    }

    // Save to localStorage
    localStorage.setItem("selectedFont", fontName);

    // Update button styles
    let i;
    for (i = 0; i < fontButtons.length; i++) {
      let btn = fontButtons[i];
      let btnFont = btn.getAttribute("data-font");

      if (btnFont === fontName) {
        // Active button - add highlight
        btn.classList.add("border-primary");
        btn.setAttribute("aria-checked", "true");
      } else {
        // Not active - remove highlight
        btn.classList.remove("border-primary");
        btn.setAttribute("aria-checked", "false");
      }
    }
  }

  // Add click event to each font button
  let fb;
  for (fb = 0; fb < fontButtons.length; fb++) {
    fontButtons[fb].addEventListener("click", function() {
      let fontName = this.getAttribute("data-font");
      applyFont(fontName);
    });
  }


  /* ---- RESET SETTINGS ---- */

  if (resetSettingsButton) {
    resetSettingsButton.addEventListener("click", function() {
      // Reset font to default (Tajawal)
      applyFont("tajawal");

      // Reset color to default (Blue = index 0)
      applyThemeColor(0);

      // Reset theme to dark mode
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");

      // Clear all saved values
      localStorage.removeItem("themeColorIndex");
      localStorage.removeItem("selectedFont");
    });
  }


  /* ---- LOAD SAVED SETTINGS WHEN PAGE OPENS ---- */

  // Load saved font
  let savedFont = localStorage.getItem("selectedFont");
  if (savedFont) {
    applyFont(savedFont);
  } else {
    applyFont("tajawal");
  }

  // Load saved color
  let savedColorIndex = localStorage.getItem("themeColorIndex");
  if (savedColorIndex !== null) {
    applyThemeColor(parseInt(savedColorIndex));
  }


  /* ============================================================
     6. SCROLL TO TOP BUTTON
     How it works:
     - The button is hidden at the start
     - When user scrolls more than 400px, the button appears
     - When clicked, page scrolls smoothly back to the top
  ============================================================ */

  let scrollToTopButton = document.getElementById("scroll-to-top");

  function checkScrollPosition() {
    if (!scrollToTopButton) {
      return;
    }

    if (window.scrollY > 400) {
      // Show the button
      scrollToTopButton.classList.remove("opacity-0", "invisible");
      scrollToTopButton.classList.add("opacity-100", "visible");
    } else {
      // Hide the button
      scrollToTopButton.classList.add("opacity-0", "invisible");
      scrollToTopButton.classList.remove("opacity-100", "visible");
    }
  }

  if (scrollToTopButton) {
    scrollToTopButton.addEventListener("click", function() {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Run every time the user scrolls
  window.addEventListener("scroll", function() {
    checkScrollPosition();
  });

  // Run once when the page first loads
  checkScrollPosition();


}); // End of DOMContentLoaded