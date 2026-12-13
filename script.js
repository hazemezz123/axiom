/* Merged script.js - every member's script kept as written, wrapped in
   its own IIFE and scoped to its own wrapper so the shared class names
   (.item, .tab, .card, .line, .photo) cannot reach another section. */

/* ---------- axiom-homepage script.js ---------- */
(function () {
  "use strict";
  var root = document.querySelector(".m-home");
  if (!root) { return; }

    // The images used by the three hero slides
    var heroImages = [
        "images/imgi_2_hero-1600.webp",
        "images/imgi_4_arm-1600.webp",
        "images/imgi_6_rover-1600.webp"
    ];

    // Get the elements that we want to change
    var heroImage = root.querySelector("#heroImage");
    var currentSlide = root.querySelector("#currentSlide");
    var progressLine = root.querySelector("#progressLine");
    var nextButton = root.querySelector("#nextButton");
    var previousButton = root.querySelector("#previousButton");

    // Start with the first image
    var slideNumber = 0;

    // This function changes the image and slide number
    function showSlide() {
        heroImage.style.backgroundImage = "url('" + heroImages[slideNumber] + "')";
        currentSlide.textContent = "0" + (slideNumber + 1);
        progressLine.style.width = ((slideNumber + 1) / heroImages.length * 100) + "%";
    }

    // Go to the next image when the right arrow is clicked
    nextButton.addEventListener("click", function () {
        slideNumber = slideNumber + 1;

        if (slideNumber >= heroImages.length) {
            slideNumber = 0;
        }

        showSlide();
    });

    // Go to the previous image when the left arrow is clicked
    previousButton.addEventListener("click", function () {
        slideNumber = slideNumber - 1;

        if (slideNumber < 0) {
            slideNumber = heroImages.length - 1;
        }

        showSlide();
    });
})();

/* ---------- js script.js ---------- */
(function () {
  "use strict";
  var root = document.querySelector(".m-hero");
  if (!root) { return; }

    /* =========================================================
       Section 9 — brief composer interaction
       - "Copy Structured Brief" builds a plain-text brief and copies it
       - "Open in Mail Client" opens a prefilled mailto: draft
       - Required fields are checked before either action runs
       ========================================================= */

    (function () {
      "use strict";

      var DESK_EMAIL = "engineering@kova-robotics.example";

      var form = root.querySelector("#briefForm");
      var nameInput = root.querySelector("#name");
      var orgInput = root.querySelector("#organization");
      var disciplineSelect = root.querySelector("#discipline");
      var scopeInput = root.querySelector("#scope");
      var copyBtn = root.querySelector("#copyBtn");
      var copyBtnLabel = root.querySelector("#copyBtnLabel");
      var statusEl = root.querySelector("#status");

      var statusTimer = null;
      var copyTimer = null;

      /* ---------- helpers ---------- */

      function showStatus(message, type) {
        window.clearTimeout(statusTimer);
        statusEl.textContent = message;
        statusEl.className =
          "brief-form__status is-visible" + (type ? " is-" + type : "");

        statusTimer = window.setTimeout(function () {
          statusEl.className = "brief-form__status";
          statusEl.textContent = "";
        }, 4500);
      }

      function clearInvalid() {
        [nameInput, scopeInput].forEach(function (input) {
          input.classList.remove("is-invalid");
          input.removeAttribute("aria-invalid");
        });
      }

      /* Returns true when both required fields have content. */
      function validate() {
        clearInvalid();
        var missing = [];

        if (!nameInput.value.trim()) {
          nameInput.classList.add("is-invalid");
          nameInput.setAttribute("aria-invalid", "true");
          missing.push("name");
        }

        if (!scopeInput.value.trim()) {
          scopeInput.classList.add("is-invalid");
          scopeInput.setAttribute("aria-invalid", "true");
          missing.push("operational scope");
        }

        if (missing.length) {
          showStatus("Add your " + missing.join(" and ") + " first.", "error");
          var firstEmpty = missing[0] === "name" ? nameInput : scopeInput;
          firstEmpty.focus();
          return false;
        }

        return true;
      }

      function readForm() {
        return {
          name: nameInput.value.trim(),
          organization: orgInput.value.trim(),
          discipline: disciplineSelect.value,
          scope: scopeInput.value.trim()
        };
      }

      /* The text that gets copied to the clipboard. */
      function buildBrief(data) {
        var lines = [
          "PROJECT BRIEF",
          "================================",
          "Name:            " + data.name,
          "Organization:    " + (data.organization || "—"),
          "Discipline:      " + data.discipline,
          "",
          "Operational scope & constraints:",
          data.scope,
          "",
          "================================",
          "Prepared for the engineering desk",
          DESK_EMAIL
        ];

        return lines.join("\n");
      }

      function buildMailto(data) {
        var subject = "Project brief — " + data.name;
        if (data.organization) {
          subject += " (" + data.organization + ")";
        }

        var body = buildBrief(data);
        return (
          "mailto:" +
          DESK_EMAIL +
          "?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(body)
        );
      }

      /* Clipboard API first, hidden textarea as the fallback for older browsers.
         If the API neither resolves nor rejects, the fallback still runs. */
      function copyText(text, onDone) {
        var settled = false;

        function finish(ok) {
          if (settled) {
            return;
          }
          settled = true;
          onDone(ok);
        }

        if (navigator.clipboard && window.isSecureContext) {
          window.setTimeout(function () {
            finish(fallbackCopy(text));
          }, 900);

          navigator.clipboard.writeText(text).then(
            function () {
              finish(true);
            },
            function () {
              finish(fallbackCopy(text));
            }
          );
          return;
        }

        finish(fallbackCopy(text));
      }

      function fallbackCopy(text) {
        var helper = document.createElement("textarea");
        helper.value = text;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.top = "-1000px";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();

        var ok = false;
        try {
          ok = document.execCommand("copy");
        } catch (error) {
          ok = false;
        }

        document.body.removeChild(helper);
        return ok;
      }

      /* ---------- events ---------- */

      copyBtn.addEventListener("click", function () {
        if (!validate()) {
          return;
        }

        copyText(buildBrief(readForm()), function (ok) {
          if (!ok) {
            showStatus("Could not copy automatically — select the text and press Ctrl + C.", "error");
            return;
          }

          copyBtn.classList.add("is-copied");
          copyBtnLabel.textContent = "Copied to clipboard";

          window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(function () {
            copyBtn.classList.remove("is-copied");
            copyBtnLabel.textContent = "Copy Structured Brief";
          }, 2400);

          showStatus("Structured brief copied. Paste it into email, chat or a document.", "success");
        });
      });

      form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!validate()) {
          return;
        }

        window.location.href = buildMailto(readForm());
        showStatus("Opening your mail client with the brief filled in.", "success");
      });

      /* Clear the red outline as soon as the person starts fixing the field. */
      [nameInput, scopeInput].forEach(function (input) {
        input.addEventListener("input", function () {
          if (input.classList.contains("is-invalid") && input.value.trim()) {
            input.classList.remove("is-invalid");
            input.removeAttribute("aria-invalid");
          }
        });
      });
    })();
})();

/* ---------- Eslam (2) script.js ---------- */
(function () {
  "use strict";
  var root = document.querySelector(".m-about");
  if (!root) { return; }

    const image = root.querySelector(".image");
    const lightbox = root.querySelector("#lightbox");

    image.onclick = () => {
      lightbox.querySelector("img").src = image.src;
      lightbox.classList.add("open");
    };

    lightbox.onclick = () => lightbox.classList.remove("open");
})();

/* ---------- p6 script.js ---------- */
(function () {
  "use strict";
  var root = document.querySelector(".m-caps");
  if (!root) { return; }

    // When you click a card, it gets a blue border.
    let cards = root.querySelectorAll(".card");

    cards.forEach(function(card) {
        card.addEventListener("click", function() {
            // Remove the selected class from all cards.
            cards.forEach(function(item) {
                item.classList.remove("selected");
            });

            // Add the selected class to the card we clicked.
            card.classList.add("selected");
        });
    });
})();

/* ---------- Ahmed(4) script.js ---------- */
(function () {
  "use strict";
  var root = document.querySelector(".m-motion");
  if (!root) { return; }

    // 1) بنجيب العناصر من الصفحة
    const items = root.querySelectorAll(".item");   // عناصر القائمة (3)
    const photos = root.querySelectorAll(".photo"); // الصور (3)
    const fig = root.querySelector("#fig");         // سطر FIG
    const text = root.querySelector("#text");       // الجملة اللي تحت

    // 2) كلام كل عنصر (الترتيب زي القائمة)
    const captions = [
      {
        fig: "FIG. 01 / ARTICULATED JOINTS",
        text: "A human-shaped platform can reach tools and work surfaces designed around the human body."
      },
      {
        fig: "FIG. 02 / PRECISE GRIPPING",
        text: "A robotic arm repeats the same task with speed and accuracy, again and again."
      },
      {
        fig: "FIG. 03 / AUTONOMOUS MOVEMENT",
        text: "A mobile robot carries loads across warehouses without needing a driver."
      }
    ];

    // 3) لكل عنصر: لما أدوس عليه
    items.forEach(function (item, index) {
      item.addEventListener("click", function () {

        // نشيل active من كل العناصر ونشيل show من كل الصور
        items.forEach(function (i) { i.classList.remove("active"); });
        photos.forEach(function (p) { p.classList.remove("show"); });

        // نحط active على العنصر اللي اتداس، و show على الصورة بتاعته
        item.classList.add("active");
        photos[index].classList.add("show");

        // نغير الكلام
        fig.textContent = captions[index].fig;
        text.textContent = captions[index].text;
      });
    });
})();

/* ---------- js script.js ---------- */
(function () {
  "use strict";
  var root = document.querySelector(".m-sees");
  if (!root) { return; }

    const slider = root.querySelector("#slider");
    const camera = root.querySelector("#camera");
    const line = root.querySelector(".line");

    function update() {
      camera.style.clipPath = "inset(0 " + (100 - slider.value) + "% 0 0)";
      line.style.left = slider.value + "%";
    }

    slider.addEventListener("input", update);
    update();
})();

/* ---------- Youssef6 script.js ---------- */
(function () {
  "use strict";
  var root = document.querySelector(".m-field");
  if (!root) { return; }

    // ٣ عناصر بس: كل واحد فيه صورة وجملة
    // عشان تحط صورتك: حط الصورة في فولدر اسمه images واكتب مسارها في image
    const items = [
      { image: "images/manufacturing.jpg", text: "Check part alignment before assembly." },
      { image: "images/logistics.jpg",     text: "Sort and move packages faster." },
      { image: "images/research.jpg",      text: "Run lab experiments with precision." }
    ];

    // بنجيب العناصر من الصفحة
    const tabs = root.querySelectorAll(".tab");
    const card = root.querySelector("#card");
    const caption = root.querySelector("#caption");

    // لما نضغط على أي تاب
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {

        // 1) شيل active من كل التابات
        tabs.forEach(function (t) {
          t.classList.remove("active");
        });

        // 2) حط active على التاب اللي اتضغط
        tab.classList.add("active");

        // 3) هات رقم التاب وغيّر الصورة والجملة
        const number = tab.dataset.index;
        caption.textContent = items[number].text;
        card.style.backgroundImage =
          "linear-gradient(to top, rgba(0,0,0,0.5), transparent), url(" + items[number].image + ")";
      });
    });
})();

/* ---------- web project script.js ---------- */
(function () {
  "use strict";
  var root = document.querySelector(".m-process");
  if (!root) { return; }

    const items = root.querySelectorAll('.item');

    items.forEach((item) => {

      item.addEventListener('click', () => {

        items.forEach((other) => {
          if (other !== item) other.classList.remove('is-open');
        });

        item.classList.toggle('is-open');
      });
    });
})();

/* ---------- js script.js ---------- */
(function () {
  "use strict";
  var root = document.querySelector(".m-apps");
  if (!root) { return; }

    const data = [
      { title: "Manufacturing", image: "images/manufacturing.jpg",
        text: "Force-controlled manipulators and vision-guided workcells built to handle mixed-model production runs without rigid fixtures.",
        points: ["Vision-guided part picking from unstructured bins", "Closed-loop torque monitoring for precision fastening"] },
      { title: "Logistics", image: "images/logistics.jpg",
        text: "Autonomous vehicles that move materials from the dock to the production line with no manual handling.",
        points: ["Automatic pallet and tote transport", "Real-time route planning around people and obstacles"] },
      { title: "Research", image: "images/research.jpg",
        text: "Open platforms for testing embodied AI and automating repetitive laboratory work.",
        points: ["Flexible testbeds for new algorithms", "Repeatable experiments under controlled conditions"] },
      { title: "Healthcare", image: "images/healthcare.jpg",
        text: "Robots that carry sterile supplies and support diagnostic laboratories.",
        points: ["Contact-free delivery of sealed supplies", "Sample transport between hospital departments"] },
      { title: "Education", image: "images/education.jpg",
        text: "Hands-on platforms for university mechatronics and autonomy courses.",
        points: ["Real hardware for student projects", "Grasp planning with a programmable robot hand"] },
      { title: "Industrial Operations", image: "images/industrial-operations.jpg",
        text: "Machines that inspect and maintain equipment in places unsafe for people.",
        points: ["Remote inspection of hazardous areas", "Mapping equipment clearances in a facility"] }
    ];

    const tabs = root.querySelectorAll(".tab");
    const image = root.querySelector("#image");
    const title = root.querySelector("#title");
    const description = root.querySelector("#description");
    const list = root.querySelector("#list");

    function show(index) {
      const item = data[index];

      tabs.forEach(function (tab) { tab.classList.remove("active"); });
      tabs[index].classList.add("active");

      image.src = item.image;
      image.alt = item.title;
      title.textContent = item.title;
      description.textContent = item.text;

      list.innerHTML = "";
      item.points.forEach(function (point) {
        list.innerHTML += "<li>" + point + "</li>";
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { show(index); });
    });

    show(0);
})();

/* ---------- axiom script.js ---------- */
(function () {
  "use strict";
  var root = document.querySelector(".m-axiom");
  if (!root) { return; }

    // Current year in footer
    root.querySelector("#year").textContent = new Date().getFullYear();

    // Subtle parallax on the hand, following the pointer
    const art = root.querySelector("#art");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) {
      addEventListener("pointermove", e => {
        const x = (e.clientX / innerWidth - .5) * 14;
        const y = (e.clientY / innerHeight - .5) * 10;
        art.style.transform = `translate(${x}px, ${y}px)`;
      });
    }
})();
