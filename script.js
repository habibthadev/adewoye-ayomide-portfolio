(function () {
  "use strict";

  var root = document.documentElement;
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var canAnimate =
    typeof window.anime !== "undefined" && !prefersReduced.matches;

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }
  function $all(selector, scope) {
    return Array.prototype.slice.call(
      (scope || document).querySelectorAll(selector),
    );
  }
  function storeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {}
  }

  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "absolute";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(ta);
      if (done) done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        if (done) done();
      }, fallback);
    } else {
      fallback();
    }
  }

  var themeToggle = $("#theme-toggle");
  var themeMeta = $("#theme-color-meta");
  function syncThemeToggle() {
    var dark = root.dataset.theme === "dark";
    if (!themeToggle) return;
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.setAttribute(
      "aria-label",
      dark ? "Switch to light mode" : "Switch to dark mode",
    );
    var sun = $(".theme-icon-sun", themeToggle);
    var moon = $(".theme-icon-moon", themeToggle);
    if (sun) sun.hidden = dark;
    if (moon) moon.hidden = !dark;
    if (themeMeta)
      themeMeta.setAttribute("content", dark ? "#0a0a0a" : "#ffffff");
  }
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      storeSet("theme", next);
      syncThemeToggle();
    });
  }
  syncThemeToggle();

  var menuButtons = $all("[data-menu-btn]");
  function closeMenus(exceptBtn) {
    menuButtons.forEach(function (btn) {
      if (btn === exceptBtn) return;
      var menu = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", "false");
      if (menu) menu.hidden = true;
    });
  }
  menuButtons.forEach(function (btn) {
    var menu = document.getElementById(btn.getAttribute("aria-controls"));
    if (!menu) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      closeMenus(btn);
      btn.setAttribute("aria-expanded", String(!open));
      menu.hidden = open;
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        btn.setAttribute("aria-expanded", "false");
        menu.hidden = true;
      }
    });
    menu.addEventListener("keydown", function (event) {
      var items = $all('[role="menuitem"]', menu);
      var index = items.indexOf(document.activeElement);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        var next =
          event.key === "ArrowDown"
            ? items[(index + 1) % items.length]
            : items[(index - 1 + items.length) % items.length];
        if (next) next.focus();
      } else if (event.key === "Escape") {
        btn.setAttribute("aria-expanded", "false");
        menu.hidden = true;
        btn.focus();
      }
    });
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest(".has-menu")) closeMenus(null);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenus(null);
  });

  var navLinks = $all("a[data-section]");
  function setCurrentSection(id) {
    navLinks.forEach(function (link) {
      if (link.dataset.section === id)
        link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }
  if ("IntersectionObserver" in window && navLinks.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setCurrentSection(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -60% 0px", threshold: 0 },
    );
    $all("main > section[id]").forEach(function (section) {
      spy.observe(section);
    });
  }

  var copyStatus = $("#copy-status");
  $all("[data-copy-section]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.dataset.copySection;
      var url = window.location.href.split("#")[0] + "#" + id;
      var linkIcon = $(".link-ic-link", btn);
      var checkIcon = $(".link-ic-check", btn);
      copyText(url, function () {
        if (copyStatus)
          copyStatus.textContent = "Link to the " + id + " section copied.";
        if (linkIcon) linkIcon.hidden = true;
        if (checkIcon) checkIcon.hidden = false;
        window.setTimeout(function () {
          if (linkIcon) linkIcon.hidden = false;
          if (checkIcon) checkIcon.hidden = true;
        }, 1500);
      });
    });
  });

  var tabs = $all(".tab[data-filter]");
  var projectItems = $all(".project-item");
  var projectPanel = $("#project-panel");
  function activateTab(tab, focusIt) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    if (projectPanel) projectPanel.setAttribute("aria-labelledby", tab.id);
    var filter = tab.dataset.filter;
    var visible = [];
    projectItems.forEach(function (item) {
      var tools = (item.dataset.tools || "").split(" ");
      var show = filter === "all" || tools.indexOf(filter) > -1;
      item.hidden = !show;
      if (show) visible.push(item);
    });
    if (canAnimate && visible.length) {
      window.anime({
        targets: visible,
        opacity: [0, 1],
        translateY: [6, 0],
        duration: 280,
        easing: "easeOutExpo",
        delay: window.anime.stagger(35),
      });
    }
    if (focusIt) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      activateTab(tab, false);
    });
    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      else if (event.key === "ArrowLeft")
        next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (event.key === "Home") next = tabs[0];
      else if (event.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        event.preventDefault();
        activateTab(next, true);
      }
    });
  });

  if (canAnimate) {
    window.anime({
      targets: ".site-header",
      opacity: [0, 1],
      translateY: [-12, 0],
      filter: ["blur(4px)", "blur(0px)"],
      duration: 550,
      easing: "easeOutExpo",
    });
    var heroTl = window.anime.timeline({ easing: "easeOutExpo" });
    heroTl.add(
      {
        targets: ".hero-portrait",
        opacity: [0, 1],
        scale: [0.85, 1],
        duration: 500,
      },
      60,
    );
    heroTl.add(
      {
        targets: ".name-part",
        opacity: [0, 1],
        translateY: [14, 0],
        duration: 550,
        delay: window.anime.stagger(90),
      },
      120,
    );
    heroTl.add(
      {
        targets: ".hero-role",
        opacity: [0, 1],
        duration: 450,
      },
      300,
    );
    heroTl.add(
      {
        targets: ".prose p",
        opacity: [0, 1],
        translateY: [10, 0],
        duration: 550,
        delay: window.anime.stagger(90),
      },
      350,
    );
    heroTl.add(
      {
        targets: ".hero-actions",
        opacity: [0, 1],
        translateY: [10, 0],
        duration: 500,
      },
      480,
    );

    var enterEls = $all(".section[data-enter]:not(.about)");
    if ("IntersectionObserver" in window && enterEls.length) {
      enterEls.forEach(function (el) {
        window.anime.set(el, {
          opacity: 0,
          translateY: 12,
          filter: "blur(6px)",
        });
      });
      var enterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            enterObserver.unobserve(entry.target);
            window.anime({
              targets: entry.target,
              opacity: [0, 1],
              translateY: [12, 0],
              filter: ["blur(6px)", "blur(0px)"],
              duration: 600,
              easing: "easeOutExpo",
            });
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -8% 0px" },
      );
      enterEls.forEach(function (el) {
        enterObserver.observe(el);
      });
    }
  }

  var scrollLockCount = 0;
  var savedScrollY = 0;
  function lockScroll() {
    if (scrollLockCount === 0) {
      savedScrollY = window.scrollY;
      document.body.style.position = "fixed";
      document.body.style.top = "-" + savedScrollY + "px";
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
    }
    scrollLockCount++;
    root.classList.add("modal-open");
  }
  function unlockScroll() {
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount > 0) return;
    root.classList.remove("modal-open");
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, savedScrollY);
    window.requestAnimationFrame(function () {
      root.style.scrollBehavior = "";
    });
  }
  function animateDialog(dialog) {
    if (!canAnimate) return;
    window.anime({
      targets: dialog,
      opacity: [0, 1],
      scale: [0.97, 1],
      duration: 200,
      easing: "easeOutExpo",
    });
  }
  $all("dialog").forEach(function (dialog) {
    dialog.addEventListener("close", unlockScroll);
    $all("[data-dialog-close]", dialog).forEach(function (button) {
      button.addEventListener("click", function () {
        if (dialog.open) dialog.close();
      });
    });
    dialog.addEventListener("click", function (event) {
      var rect = dialog.getBoundingClientRect();
      var inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      if (!inside && dialog.open) dialog.close();
    });
  });

  var PROJECTS = {
    inflation: {
      title: "What drives inflation in Nigeria? A 16-year analysis in Excel",
      tool: "Excel · 10-Day Data Analysis Challenge, March 2026",
      alt: "Excel dashboard from the Nigeria inflation analysis",
      images: [
        {
          src: "assets/img/projects/inflation-in-nigeria/image-one.webp",
          thumb: "assets/img/projects/inflation-in-nigeria/image-one.webp",
        },
      ],
      x: null,
      linkedin: "https://lnkd.in/p/eathvTh4",
      github: null,
      body: [
        "<strong>The question:</strong> Nigeria is one of the world's top oil producers, so why do oil prices show almost no relationship with domestic inflation? I wanted to see what does move inflation.",
        "<strong>The data:</strong> 198 monthly observations from January 2008 to June 2024, from a public Kaggle dataset. It includes the inflation rate, crude oil price, oil production and six sectoral CPI indices (food, health, transport, energy, education and others).",
        "<strong>Approach:</strong> I cleaned the data in Excel, then ran correlation analysis across all the indicators, a simple regression of inflation on food CPI, and a comparison of average inflation across economic periods. I presented the results in an Excel dashboard and a short deck.",
        "<strong>What I found:</strong> Food CPI has the strongest link to inflation (correlation 0.84), ahead of health and transport (both 0.82), and energy and education (both 0.80). Crude oil price sits at -0.099, effectively no relationship.",
        "A regression on food CPI (Inflation = 0.023 × CPI Food + 7.717) gives an R² of 0.7079, so food prices explain about 71% of the variation in inflation (p < 0.001).",
        "Average inflation climbed with each period: 10.82% before 2016, 13.93% during the recession, 16.32% during COVID, and 27.27% from 2023 to 2024.",
        "Average inflation before the June 2023 naira devaluation was 13.05%. After it, 29.81%. Inflation peaked at 34.19% in 2024.",
        "<strong>Limits:</strong> Food CPI is a component of headline inflation, so a high R² is partly built in. The 2023 comparison doesn't separate the devaluation from other changes at the time, such as fuel subsidy removal. The dataset has no exchange rate series, so the link from the naira to import costs to food prices is a reasoned explanation, not something I tested.",
        "<strong>What I learned:</strong> I expected oil prices to drive inflation, and the data disagreed. Good analysis means letting the data change your mind.",
      ],
    },
    road: {
      title:
        "Road Traffic Crashes in Ekiti State: an interactive Power BI dashboard",
      tool: "Power BI · Final-year dissertation",
      alt: "Power BI dashboard screenshot: Road Traffic Crashes in Ekiti State",
      images: [
        {
          src: "assets/img/projects/road-crashes/image-one.webp",
          thumb: "assets/img/projects/road-crashes/image-one-thumb.webp",
        },
        {
          src: "assets/img/projects/road-crashes/image-two.webp",
          thumb: "assets/img/projects/road-crashes/image-two-thumb.webp",
        },
        {
          src: "assets/img/projects/road-crashes/image-three.webp",
          thumb: "assets/img/projects/road-crashes/image-three-thumb.webp",
        },
        {
          src: "assets/img/projects/road-crashes/image-four.webp",
          thumb: "assets/img/projects/road-crashes/image-four-thumb.webp",
        },
        {
          src: "assets/img/projects/road-crashes/image-five.webp",
          thumb: "assets/img/projects/road-crashes/image-five-thumb.webp",
        },
      ],
      x: null,
      linkedin: "https://lnkd.in/p/egqFtmrn",
      github: "https://github.com/adewoyeayomide1-oss/ekiti-road-traffic-crashes-2018-2025",
      body: [
        "<strong>Background:</strong> My final year dissertation analyzed 95 months of Federal Road Safety Corps (FRSC) crash records from Ekiti State, using Excel, MySQL and R. I built an ARIMA(0,1,1) model to forecast crash numbers. The output was a written report, which is hard for most people to explore. I wanted to see what the same data would look like if someone could click through it.",
        "<strong>What I built:</strong> I rebuilt the analysis as an interactive Power BI dashboard. It has KPI cards for total crashes, deaths, injuries and average monthly crashes, with Year and Season slicers that filter every view at once. A year-by-month matrix shows patterns across the whole period, and a severity mix chart and a rainy vs dry season comparison sit alongside the trend. I also brought the 12-month ARIMA forecast from my dissertation into the dashboard, next to the historical trend, so the model's projections can be read against what actually happened.",
        "<strong>What the data showed:</strong> 2021 was the worst year by a wide margin, with 139 crashes and 48 deaths, more than double most other years.",
        "Rainy months averaged slightly more crashes than dry months (7.56 vs 7.32 per month), but dry months were a little deadlier per crash.",
        "January 2019 recorded 15 deaths from only 5 crashes. A single month like that can distort an average, so I checked results with and without it before drawing conclusions.",
        "<strong>What I learned:</strong> Being able to filter live changed how I read the data. December 2019 had 15 crashes, roughly double that year's monthly average of 7.4, but only 4 deaths. High crash volume and high severity don't always go together, and an average can hide that if you're not careful, since one extreme month can tell a very different story from the typical one.",
      ],
    },
    targeting: {
      title: "Customer Targeting Analysis: KPMG Sprocket Central Virtual Experience",
      tool: "POWER BI · PYTHON · SQL · PERSONAL CASE STUDY, DECEMBER 2026",
      alt: "Power BI dashboard screenshot: Customer Targeting Analysis",
      images: [
        {
          src: "assets/img/projects/customer-targeting/image-one.webp",
          thumb: "assets/img/projects/customer-targeting/image-one-thumb.webp",
        },
        {
          src: "assets/img/projects/customer-targeting/image-two.webp",
          thumb: "assets/img/projects/customer-targeting/image-two-thumb.webp",
        },
        {
          src: "assets/img/projects/customer-targeting/image-three.webp",
          thumb: "assets/img/projects/customer-targeting/image-three-thumb.webp",
        },
        {
          src: "assets/img/projects/customer-targeting/image-four.webp",
          thumb: "assets/img/projects/customer-targeting/image-four-thumb.webp",
        },
        {
          src: "assets/img/projects/customer-targeting/image-five.webp",
          thumb: "assets/img/projects/customer-targeting/image-five-thumb.webp",
        },
      ],
      x: null,
      linkedin: null,
      github: "https://github.com/adewoyeayomide1-oss/sprocket-central-analysis",
      body: [
        "<strong>The problem:</strong> Sprocket Central sells bikes and cycling accessories. Its marketing team had 1,000 potential customers and needed to know whom to contact first. The data comes from KPMG's virtual experience, so it is practice data, not client work.",
        "<strong>What I did:</strong> The raw file needed real cleaning. The new-customer scores were built on random numbers, so I removed them. A 3,698-row column held junk text and code, and the product ID did not identify products (1,378 orders had ID 0). I fixed misspelt genders, two spellings of each state and an impossible birth date, and logged every change. I modelled the clean data as a star schema with my own product key, then rebuilt the main numbers in SQL on DuckDB. Python, SQL and Power BI all agree: 19,821 approved orders and $10.8M profit.",
        "<strong>What I found:</strong> Products drive profit more than customers do. Standard bikes are 72% of orders and 74% of profit. Touring bikes are 6% of orders but 12% of profit. Demand is flat across the year.",
        "<strong>A deeper question:</strong> Customers scored Top on RFM (recency, frequency and spend) averaged $5,009 in profit against $1,433 for Low, but that is only because the score includes profit. So I scored customers on January to September data and checked who bought again in October to December. Top customers returned 75% of the time and Low customers 79%. Age, wealth, industry, car ownership and state did not separate customer value either. I shortlisted 960 eligible new customers (23 under 18 and 17 with no birth date were removed) and recommended testing the ranking on a small campaign before spending on it.",
        "<strong>What I learned:</strong> The most useful result was a negative one. A score can look convincing on past data and still tell you nothing about the future, and the only way to know was to test it. Saying what did not work mattered more than any chart. With one year of data, and results this flat, I would also check a second dataset before trusting the pattern.",
      ],
    },
    financial: {
      title:
        "Financial Inclusion Dashboard: EFInA Access to Financial Services (A2F) 2026 Survey",
      tool: "Power BI · Data Analytics Intern, Octave Analytics, November 2026",
      alt: "Power BI dashboard screenshot: Financial Inclusion Dashboard",
      images: [
        {
          src: "assets/img/projects/financial-inclusion/image-one.webp",
          thumb: "assets/img/projects/financial-inclusion/image-one-thumb.webp",
        },
        {
          src: "assets/img/projects/financial-inclusion/image-two.webp",
          thumb: "assets/img/projects/financial-inclusion/image-two-thumb.webp",
        },
        {
          src: "assets/img/projects/financial-inclusion/image-three.webp",
          thumb:
            "assets/img/projects/financial-inclusion/image-three-thumb.webp",
        },
        {
          src: "assets/img/projects/financial-inclusion/image-four.webp",
          thumb:
            "assets/img/projects/financial-inclusion/image-four-thumb.webp",
        },
      ],
      x: null,
      linkedin: null,
      github: "https://github.com/adewoyeayomide1-oss/efina-a2f-2026-dashboard",
      body: [
        "<strong>The problem:</strong> EFInA's A2F survey is the main national source on how Nigerians use financial services, but the raw file is large and hard for non-technical people to explore. The goal was a dashboard that lets someone filter by region, state, sector, age group and gender and see how financial access changes.",
        "<strong>The data:</strong> The 2026 survey covers 24,916 adults, weighted to represent about 119 million Nigerian adults. Source: Enhancing Financial Inclusion & Advancement (EFInA), The Access to Financial Services in Nigeria Survey, accessed at www.a2f.ng.",
        "<strong>What I built:</strong> A six-page Power BI dashboard covering overview, geography, demographics, income and household, financial inclusion, and financial health, with synced slicers and insight text that updates as filters change. Underneath it is a star-schema model built in Power Query: four fact tables (up to 550,000 rows), six dimension tables and a bridge table for multi-answer questions. I wrote about 30 DAX measures for weighted percentages, weighted averages and distinct-respondent counts.",
        "Every figure is weighted, so it describes the adult population, not just the people surveyed. For example, 50.6% of respondents use a banking product, but the weighted figure is 55.9%.",
        "<strong>Data quality work:</strong> I audited a workbook I inherited and fixed three problems: a missing link between respondents and geography, 450 misrecorded genders (eight spellings across four languages mapped to a standard set), and a household table covering only 17,042 home owners instead of all 24,916 adults. I reconciled dashboard totals against the source SPSS file and the survey's official access categories (56.9% banked, 16.0% other formal, 5.9% informal only, 21.3% excluded). For privacy, I removed 31 identifying columns and 60 interviews without consent before modelling.",
        "I also noticed the supplied rural/urban labels looked wrong (Lagos appeared as 100% rural). I footnoted the issue on the dashboard and didn't present it as a finding.",
        "<strong>A deeper question:</strong> Women are less likely to have a bank account than men, but is that because of gender itself or because of age, education and location? A weighted logistic regression with standard errors clustered by enumeration area showed the gap shrinking from 12.7 to about 3.4 percentage points once I controlled for age, area, education, literacy, livelihood, income and zone. Most of the gap is explained by other factors, though a smaller one remains.",
        "<strong>What I learned:</strong> The hardest part was trusting the data enough to publish it. Checking totals, finding the errors and being honest about what I couldn't fix mattered more than any chart.",
      ],
    },
    sales: {
      title: "Sales performance dashboard with forecast: Excel",
      tool: "Excel · Kaggle sales dataset",
      alt: "Excel sales dashboard with forecast",
      images: [
        {
          src: "assets/img/projects/sales-performance/image-one.webp",
          thumb: "assets/img/projects/sales-performance/image-one.webp",
        },
      ],
      x: null,
      linkedin: null,
      github: null,
      body: [
        "<strong>The question:</strong> Where do sales come from, when do they peak, and what should the business expect next? I built a dashboard to answer this from three years of order data.",
        "<strong>The data:</strong> A public Kaggle sales dataset. It covers orders from January 2003 to mid-2005 across product lines, order statuses and dates.",
        "<strong>What I built:</strong> An interactive Excel dashboard with KPI cards for total sales and sales by year, a donut chart of order status, a chart of sales by product line, quarterly sales by year, and a monthly sales trend with a forecast and confidence bounds. Slicers for product line and year, plus a date timeline, let a user filter everything at once.",
        "<strong>What the data showed:</strong> Total sales were about $10.0M: $3.5M in 2003, $4.7M in 2004 and $1.8M in the first half of 2005.",
        "Classic Cars were the biggest product line by a clear margin, followed by Vintage Cars. Trains were the smallest. Almost all orders were shipped.",
        "Sales spiked sharply every November, reaching about $1M a month in both 2003 and 2004. The forecast projects another November peak in 2005, with a confidence range around it.",
        "<strong>Limits:</strong> The 2005 figures cover only part of the year, so they can't be compared directly with 2003 and 2004. A forecast from two full seasons of history has wide uncertainty, which is what the confidence bounds show.",
        "<strong>What I learned:</strong> Building this showed me how much a single pattern can dominate a dataset. The November peaks were so large that they shaped both the yearly totals and the forecast, so I learned to look at the monthly trend before trusting any summary number. It also taught me how Excel's Forecast Sheet works and how to read a confidence range, which is wide here because there were only two full years of history. And I learned that a dashboard is only useful if someone else can filter it without help, which is why I added the slicers and timeline.",
      ],
    },
    behavior: {
      title: "Introvert vs extrovert behavior dataset",
      tool: "MySQL",
      alt: "Screenshot from the introvert vs extrovert behavior dataset project",
      images: [
        {
          src: "assets/img/project-three-1200.webp",
          thumb: "assets/img/project-three-1200.webp",
        },
      ],
      x: "https://x.com/AYTECH_/status/1934607670897516908?s=46",
      linkedin: null,
      github: null,
      body: [
        "Data cleaning of a Kaggle dataset using MySQL. I created a new table to mirror the original, then worked through assessment, cleaning operations, and validation: addressing missing values and duplicates, and documenting the process on X.",
        "The goal was a reliable dataset ready for analysis, and stronger SQL skills in the process. Data cleaning is vital, though debated for its time cost and risk of bias.",
      ],
    },
  };

  var projectDialog = $("#project-dialog");
  if (projectDialog) {
    var pImg = $("#project-dialog-img", projectDialog);
    var pTitle = $("#project-dialog-title", projectDialog);
    var pKicker = $("#project-dialog-kicker", projectDialog);
    var pDesc = $("#project-dialog-desc", projectDialog);
    var pX = $("#project-dialog-x", projectDialog);
    var pLinkedIn = $("#project-dialog-linkedin", projectDialog);
    var pGithub = $("#project-dialog-github", projectDialog);
    var pThumbs = $("#project-dialog-thumbs", projectDialog);
    var pCount = $("#project-dialog-count", projectDialog);
    var currentImages = [];
    var currentIndex = 0;
    var currentProjectAlt = "";

    function setDialogImage(index) {
      if (!currentImages.length) return;
      currentIndex = (index + currentImages.length) % currentImages.length;
      var image = currentImages[currentIndex];
      pImg.src = image.src;
      pImg.alt =
        currentImages.length > 1
          ? currentProjectAlt +
            " (" +
            (currentIndex + 1) +
            " of " +
            currentImages.length +
            ")"
          : currentProjectAlt;
      if (pCount) {
        pCount.hidden = currentImages.length < 2;
        pCount.textContent = currentIndex + 1 + " / " + currentImages.length;
      }
      if (pThumbs) {
        $all(".dialog-thumb", pThumbs).forEach(function (thumb, i) {
          thumb.setAttribute("aria-current", String(i === currentIndex));
        });
      }
      if (canAnimate) {
        window.anime({
          targets: pImg,
          opacity: [0.4, 1],
          duration: 220,
          easing: "easeOutExpo",
        });
      }
    }

    function renderGallery(project) {
      currentImages = project.images || [];
      currentProjectAlt = project.alt || "";
      if (pThumbs) {
        pThumbs.innerHTML = "";
        currentImages.forEach(function (image, i) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "dialog-thumb";
          btn.setAttribute(
            "aria-label",
            "View screenshot " + (i + 1) + " of " + currentImages.length,
          );
          btn.setAttribute("aria-current", String(i === 0));
          var thumbImg = document.createElement("img");
          thumbImg.src = image.thumb;
          thumbImg.alt = "";
          thumbImg.loading = "lazy";
          thumbImg.decoding = "async";
          btn.appendChild(thumbImg);
          btn.addEventListener("click", function () {
            setDialogImage(i);
          });
          pThumbs.appendChild(btn);
        });
        pThumbs.hidden = currentImages.length < 2;
      }
      setDialogImage(0);
    }

    document.addEventListener(
      "keydown",
      function (event) {
        if (!projectDialog.open || currentImages.length < 2) return;
        if (event.key === "ArrowRight") {
          event.preventDefault();
          setDialogImage(currentIndex + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          setDialogImage(currentIndex - 1);
        }
      },
      true,
    );

    $all("[data-project]").forEach(function (button) {
      button.addEventListener("click", function () {
        var project = PROJECTS[button.dataset.project];
        if (!project) return;
        renderGallery(project);
        pTitle.textContent = project.title;
        pKicker.textContent = project.tool + " \u00B7 Case study";
        pDesc.innerHTML = project.body
          .map(function (paragraph) {
            return "<p>" + paragraph + "</p>";
          })
          .join("");
        if (project.x) {
          pX.href = project.x;
          pX.hidden = false;
        } else {
          pX.hidden = true;
        }
        if (project.linkedin) {
          pLinkedIn.href = project.linkedin;
          pLinkedIn.hidden = false;
        } else {
          pLinkedIn.hidden = true;
        }
        if (project.github && pGithub) {
          pGithub.href = project.github;
          pGithub.hidden = false;
        } else if (pGithub) {
          pGithub.hidden = true;
        }
        if (!projectDialog.open) {
          lockScroll();
          projectDialog.showModal();
        }
        animateDialog(projectDialog);
        var closeBtn = $("[data-dialog-close]", projectDialog);
        if (closeBtn) closeBtn.focus();
      });
    });
  }

  var alertDialog = $("#alert-dialog");
  function showAlert(kind, title, message) {
    if (!alertDialog) return;
    $("#alert-dialog-title", alertDialog).textContent = title;
    $("#alert-dialog-message", alertDialog).textContent = message;
    var okIcon = $("#alert-icon-success", alertDialog);
    var errIcon = $("#alert-icon-error", alertDialog);
    if (okIcon) okIcon.hidden = kind !== "success";
    if (errIcon) errIcon.hidden = kind === "success";
    if (alertDialog.open) alertDialog.close();
    lockScroll();
    alertDialog.showModal();
    animateDialog(alertDialog);
    var doneBtn = $(".alert-body .btn", alertDialog);
    if (doneBtn) doneBtn.focus();
  }

  var form = $("#contact-form");
  var submitBtn = $("#form-submit");

  function setFieldError(input, message) {
    var errorEl = document.getElementById("err-" + input.id);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (errorEl) errorEl.textContent = message || "";
    return !message;
  }

  if (form) {
    var fields = {
      name: $("#name", form),
      email: $("#email", form),
      subject: $("#subject", form),
      message: $("#message", form),
    };
    Object.keys(fields).forEach(function (key) {
      var input = fields[key];
      if (input) {
        input.addEventListener("input", function () {
          if (input.getAttribute("aria-invalid") === "true")
            setFieldError(input, "");
        });
      }
    });

    form.addEventListener("keydown", function (event) {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        if (typeof form.requestSubmit === "function") form.requestSubmit();
      }
    });

    function validate() {
      var firstInvalid = null;
      function check(input, message) {
        var ok = setFieldError(input, message);
        if (!ok && !firstInvalid) firstInvalid = input;
        return ok;
      }
      check(
        fields.name,
        fields.name.value.trim() ? "" : "Please enter your name.",
      );
      var email = fields.email.value.trim();
      if (!email) check(fields.email, "Please enter your email address.");
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        check(fields.email, "Please enter a valid email address.");
      else check(fields.email, "");
      check(
        fields.subject,
        fields.subject.value.trim() ? "" : "Please enter a subject.",
      );
      check(
        fields.message,
        fields.message.value.trim() ? "" : "Please enter your message.",
      );
      return firstInvalid;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var firstInvalid = validate();
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var label = $(".submit-label", submitBtn);
      var spinner = $(".spinner", submitBtn);
      var originalLabel = label ? label.textContent : "";
      submitBtn.disabled = true;
      submitBtn.setAttribute("aria-busy", "true");
      if (label) label.textContent = "Sending\u2026";
      if (spinner) spinner.hidden = false;

      var controller = new AbortController();
      var timeout = window.setTimeout(function () {
        controller.abort();
      }, 12000);

      fetch("https://formsubmit.co/adewoyeayomide1@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify({
          name: fields.name.value.trim(),
          email: fields.email.value.trim(),
          subject: fields.subject.value.trim(),
          message: fields.message.value.trim(),
          _subject: "Portfolio Contact: " + fields.subject.value.trim(),
          _captcha: "false",
        }),
      })
        .then(function (response) {
          window.clearTimeout(timeout);
          if (!response.ok)
            throw new Error("Request failed: " + response.status);
          form.reset();
          showAlert(
            "success",
            "Message sent",
            "Thank you for your message. It has been sent successfully. I\u2019ll be in touch soon.",
          );
        })
        .catch(function () {
          window.clearTimeout(timeout);
          showAlert(
            "error",
            "Message not sent",
            "Something went wrong while sending. Please try again, or email me directly at adewoyeayomide1@gmail.com.",
          );
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.removeAttribute("aria-busy");
          if (label) label.textContent = originalLabel;
          if (spinner) spinner.hidden = true;
        });
    });
  }

  var now = new Date();
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(now.getFullYear());
  var updatedEl = $("#last-updated");
  if (updatedEl) {
    var month = now.toLocaleDateString("en-US", { month: "short" });
    updatedEl.textContent =
      "Last updated \u00B7 " + month + " " + now.getFullYear();
  }
})();
