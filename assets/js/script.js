function isValidContactEmail(input) {
  // The browser allows a single-label domain and dots at the edges of the local part.
  const value = input.value.trim();
  return !input.validity.typeMismatch &&
    !value.includes("..") &&
    !value.startsWith(".") &&
    !value.includes(".@") &&
    /@[^@.]+\.[^@]+$/.test(value);
}

function initContactForm() {
  const contactForm = document.getElementById("contactForm");
  if (!contactForm || contactForm.dataset.initialized === "true") return;
  contactForm.dataset.initialized = "true";

  const countryPicker = contactForm.querySelector("#countryPicker");
  const countryButton = contactForm.querySelector("#countryPickerButton");
  const countryCurrent = contactForm.querySelector("#countryPickerCurrent");
  const countryCode = contactForm.querySelector("#countryCode");
  const phoneInput = contactForm.querySelector("#phone");
  const nameInput = contactForm.querySelector("#name");
  const emailInput = contactForm.querySelector("#email");
  const messageInput = contactForm.querySelector("#message");
  const countryOptions = countryPicker.querySelectorAll(".country-option");
  const formStatus = contactForm.querySelector("#formStatus");
  const submitButton = contactForm.querySelector("#contactSubmit");

  /* CONTACT_FORM_I18N_START */
  const pageLanguage = (
    document.documentElement.lang || "hy"
  ).toLowerCase();

  const isEnglish = pageLanguage.startsWith("en");
  const minimumMessageLength = 10;
  const segmenter = typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

  const formText = isEnglish
    ? {
        required: "This field is required.",
        nameTooShort: "Please enter at least 2 characters.",
        phoneDigitsOnly:
          "The phone number may contain only digits, spaces, hyphens, and parentheses.",
        phoneFormat: function (code, example) {
          return (
            "Invalid phone number format. Example: "
            + code
            + " "
            + example
          );
        },
        emailInvalid:
          "Please enter a valid email address.",
        messageTooShort:
          `Please enter at least ${minimumMessageLength} characters.`,
        sending: "Sending...",
        send: "Send",
        success:
          "Thank you. Your message has been sent successfully. We will contact you as soon as possible.",
        sendError:
          "The message could not be sent. Please try again or contact us by phone.",
        networkError:
          "The message could not be sent. Please check your internet connection and try again.",
        fieldName: "Name",
        fieldPhone: "Phone",
        fieldEmail: "Email address",
        fieldMessage: "Message",
        subject:
          "New message from Mindful Armenia website"
      }
    : {
        required: "Այս դաշտը պարտադիր է։",
        nameTooShort:
          "Խնդրում ենք գրել առնվազն 2 նիշ։",
        phoneDigitsOnly:
          "Հեռախոսահամարը կարող է պարունակել միայն թվեր։",
        phoneFormat: function (code, example) {
          return (
            "Սխալ հեռախոսահամարի ֆորմատ։ Օրինակ՝ "
            + code
            + " "
            + example
          );
        },
        emailInvalid:
          "Խնդրում ենք գրել ճիշտ էլ․ հասցե։",
        messageTooShort:
          `Խնդրում ենք գրել առնվազն ${minimumMessageLength} նիշ։`,
        sending: "Ուղարկվում է...",
        send: "Ուղարկել",
        success:
          "Շնորհակալություն։ Ձեր հաղորդագրությունը հաջողությամբ ուղարկվեց։ Մենք կկապվենք ձեզ հետ հնարավորինս շուտ։",
        sendError:
          "Չհաջողվեց ուղարկել հաղորդագրությունը։ Խնդրում ենք փորձել կրկին կամ կապ հաստատել հեռախոսով։",
        networkError:
          "Չհաջողվեց ուղարկել հաղորդագրությունը։ Խնդրում ենք ստուգել ինտերնետ կապը և փորձել կրկին։",
        fieldName: "Անուն",
        fieldPhone: "Հեռախոս",
        fieldEmail: "Էլ․ հասցե",
        fieldMessage: "Հաղորդագրություն",
        subject:
          "Նոր հաղորդագրություն Mindful Armenia կայքից"
      };
  /* CONTACT_FORM_I18N_END */

  const localLengthRules = {
    "+374": [8],
    "+7": [10],
    "+1": [10],
    "+44": [10],
    "+33": [9],
    "+49": [10, 11],
    "+39": [9, 10],
    "+34": [9],
    "+31": [9],
    "+32": [9],
    "+41": [9],
    "+43": [10, 11],
    "+46": [9],
    "+47": [8],
    "+45": [8],
    "+358": [9, 10],
    "+48": [9],
    "+420": [9],
    "+30": [10],
    "+357": [8],
    "+995": [9],
    "+971": [9],
    "+972": [9],
    "+91": [10],
    "+86": [11],
    "+81": [10],
    "+82": [10],
    "+61": [9],
    "+64": [8, 9],
    "+55": [10, 11],
    "+52": [10]
  };

  function onlyDigits(value) {
    return value.replace(/\D/g, "");
  }

  function showStatus(type, text) {
    formStatus.className = "form-status " + (type === "success" ? "is-success" : "is-error");
    formStatus.textContent = text;
  }

  function clearStatus() {
    formStatus.className = "form-status";
    formStatus.textContent = "";
  }

  function setError(inputId, message) {
    const input = contactForm.querySelector("#" + inputId);
    const row = input.closest(".form-row");
    const error = row.querySelector(".field-error");

    if (message) {
      row.classList.add("has-error");
      error.textContent = message;
      return false;
    }

    row.classList.remove("has-error");
    error.textContent = "";
    return true;
  }

  function validateName() {
    const value = nameInput.value.trim();
    if (!value) return setError("name", formText.required);
    if (value.length < 2) return setError("name", formText.nameTooShort);
    return setError("name", "");
  }

  function validatePhone() {
    const code = countryCode.value;
    const raw = phoneInput.value.trim();
    const digits = onlyDigits(raw);
    const active = countryPicker.querySelector(".country-option.is-active");
    const example = active ? active.dataset.placeholder : "";
    const allowed = localLengthRules[code] || [7, 8, 9, 10, 11, 12];

    if (!raw) return setError("phone", formText.required);

    if (!/^[0-9\s\-()]+$/.test(raw)) {
      return setError("phone", formText.phoneDigitsOnly);
    }

    if (!allowed.includes(digits.length)) {
      return setError("phone", formText.phoneFormat(code, example));
    }

    return setError("phone", "");
  }

  function validateEmail() {
    const value = emailInput.value.trim();

    if (!value) {
      return setError("email", formText.required);
    }

    if (!isValidContactEmail(emailInput)) {
      return setError("email", formText.emailInvalid);
    }

    return setError("email", "");
  }

  function validateMessage() {
    const value = messageInput.value.trim();
    if (!value) return setError("message", formText.required);
    const characters = segmenter ? segmenter.segment(value) : value;
    let count = 0;
    for (const character of characters) {
      if (++count === minimumMessageLength) return setError("message", "");
    }
    return setError("message", formText.messageTooShort);
  }

  countryButton.addEventListener("click", function (event) {
    event.preventDefault();
    event.stopPropagation();

    countryPicker.classList.toggle("is-open");

    const isOpen = countryPicker.classList.contains("is-open");
    countryButton.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  countryOptions.forEach(function (option) {
    option.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();

      countryOptions.forEach(function (item) {
        item.classList.remove("is-active");
      });

      option.classList.add("is-active");
      countryCode.value = option.dataset.code;
      countryCurrent.textContent = option.dataset.label || option.textContent.trim();
      phoneInput.placeholder = option.dataset.placeholder || "";
      countryPicker.classList.remove("is-open");
      countryButton.setAttribute("aria-expanded", "false");

      if (phoneInput.value.trim()) validatePhone();
    });
  });

  phoneInput.addEventListener("input", function () {
    phoneInput.value = phoneInput.value.replace(/[^\d\s\-()]/g, "");
  });

  ["name", "phone", "email", "message"].forEach(function (id) {
    const input = contactForm.querySelector("#" + id);
    if (!input) return;

    input.addEventListener("blur", function () {
      if (id === "name") validateName();
      if (id === "phone") validatePhone();
      if (id === "email") validateEmail();
      if (id === "message") validateMessage();
    });
  });

  contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearStatus();

    const valid = Boolean(
      validateName() &
      validatePhone() &
      validateEmail() &
      validateMessage()
    );

    if (!valid) return;

    submitButton.disabled = true;
    submitButton.textContent = formText.sending;

    const name = nameInput.value.trim();
    const code = countryCode.value;
    const phone = phoneInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();

    const formData = new FormData();
    formData.append(formText.fieldName, name);
    formData.append(formText.fieldPhone, code + " " + phone);
    formData.append(formText.fieldEmail, email);
    formData.append(formText.fieldMessage, message);
    formData.append("_subject", formText.subject);

    try {
      const response = await fetch("https://formspree.io/f/xrewvynj", {
        method: "POST",
        body: formData,
        headers: {
          "Accept": "application/json"
        }
      });

      if (response.ok) {
        contactForm.reset();
        countryCode.value = "+374";
        countryCurrent.textContent = "🇦🇲 ARM +374";
        phoneInput.placeholder = "44 18 1230";

        countryOptions.forEach(function (item) {
          item.classList.remove("is-active");
        });

        const armOption = countryPicker.querySelector('.country-option[data-code="+374"]');
        if (armOption) armOption.classList.add("is-active");

        showStatus("success", formText.success);
      } else {
        showStatus("error", formText.sendError);
      }
    } catch (error) {
      showStatus("error", formText.networkError);
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = formText.send;
    }
  });
}

document.addEventListener("DOMContentLoaded", initContactForm);

document.addEventListener("click", function (event) {
  const countryPicker = document.querySelector("#contactForm #countryPicker.is-open");
  if (countryPicker && !countryPicker.contains(event.target)) {
    countryPicker.classList.remove("is-open");
    countryPicker.querySelector("#countryPickerButton").setAttribute("aria-expanded", "false");
  }
});

const socialProfileUrls = {
  facebook: "https://www.facebook.com/mindful.mhc",
  instagram: "https://www.instagram.com/mindful.center/"
};

document.addEventListener("click", function (event) {
  if (event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!(event.target instanceof Element)) return;

  const link = event.target.closest("a[data-social-profile]");
  const destination = link && socialProfileUrls[link.dataset.socialProfile];
  if (!destination) return;

  event.preventDefault();
  window.open(destination, "_blank", "noopener");
});















































(function () {
  const siteRoot = new URL("../../", document.currentScript.src);
  const socialLinks = [
    ["Facebook", socialProfileUrls.facebook, "M14 8.2V6.6c0-.8.2-1.3 1.3-1.3h1.6V2.5c-.8-.1-1.6-.2-2.4-.2-2.5 0-4.2 1.5-4.2 4.2v1.7H7.5v3.2h2.8v8.3H14v-8.3h2.7l.4-3.2H14z"],
    ["Instagram", socialProfileUrls.instagram, "M7.5 2.8h9A4.7 4.7 0 0 1 21.2 7.5v9a4.7 4.7 0 0 1-4.7 4.7h-9a4.7 4.7 0 0 1-4.7-4.7v-9A4.7 4.7 0 0 1 7.5 2.8zm0 2A2.7 2.7 0 0 0 4.8 7.5v9a2.7 2.7 0 0 0 2.7 2.7h9a2.7 2.7 0 0 0 2.7-2.7v-9a2.7 2.7 0 0 0-2.7-2.7h-9zm4.5 3a4.2 4.2 0 1 1 0 8.4 4.2 4.2 0 0 1 0-8.4zm0 2a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4zm4.6-2.3a1 1 0 1 1 0 2.1 1 1 0 0 1 0-2.1z"],
    ["WhatsApp", "https://wa.me/37444181230", "M12 2.2a9.7 9.7 0 0 0-8.4 14.5L2.4 21.8l5.2-1.2A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .7.7-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.5-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.2.2-.3.2-.6.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2.1-.4 0-.5 0-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.4 3.9.6.3 1.1.4 1.5.5.6.2 1.2.1 1.6.1.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1-.2-.1-.4-.2-.7-.3z"],
    ["Telegram", "tg://resolve?phone=37444181230", "M21.8 4.6 18.6 19.7c-.2 1-.8 1.2-1.6.8l-4.8-3.6-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9L18.1 6.7c.4-.3-.1-.5-.6-.2L6.6 13.4 1.9 12c-1-.3-1-1 .2-1.5L20.5 3.4c.9-.3 1.7.2 1.3 1.2z"]
  ];

  document.addEventListener("DOMContentLoaded", function () {
    const footer = document.querySelector("body > .site-footer");
    if (!footer) return;

    const isEnglish = document.documentElement.lang === "en";
    const localeRoot = new URL(isEnglish ? "en/" : "am/", siteRoot);
    const contact = isEnglish ? "Contact" : "Կապ";
    const homeTitle = isEnglish ? "Home" : "Գլխավոր";
    const menuTitle = isEnglish ? "Explore" : "Կայքի բաժիններ";
    const address = isEnglish ? "15a Nalbandyan Blind Alley, Yerevan" : "Նալբանդյան փակուղի 15ա, Երևան";
    const links = [
      ["index.html", homeTitle],
      ["team.html", isEnglish ? "Our team" : "Մեր թիմը"],
      ["services.html", isEnglish ? "Services" : "Ծառայություններ"],
      ["index.html#faq", isEnglish ? "Frequently asked questions" : "Հաճախ տրվող հարցեր"],
      ["contact.html", contact]
    ];

    const navigation = links.map(function ([page, label]) {
      return `<li><a href="${new URL(page, localeRoot)}">${label}</a></li>`;
    }).join("");
    const socials = socialLinks.map(function ([label, destination, icon]) {
      return `<a href="${destination}" target="_blank" rel="noopener" aria-label="${label}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"></path></svg>
      </a>`;
    }).join("");

    footer.insertAdjacentHTML("afterbegin", `
      <div class="container footer-content">
        <a class="footer-logo" href="${new URL("index.html", localeRoot)}" aria-label="Mindful Armenia · ${homeTitle}">
          <img src="${new URL("assets/images/logos/5.png", siteRoot)}" alt="" width="1001" height="981" loading="lazy">
        </a>
        <nav class="footer-nav" aria-labelledby="footer-menu-title">
          <h2 id="footer-menu-title">${menuTitle}</h2>
          <ul>${navigation}</ul>
        </nav>
        <div class="footer-contact">
          <h2>${contact}</h2>
          <address class="footer-contact-details">
            <a href="tel:+37444181230">+374 44 18 12 30</a>
            <a href="mailto:mindful.arm@gmail.com">mindful.arm@gmail.com</a>
            <a href="${new URL("contact.html#contact-maps-title", localeRoot)}">${address}</a>
          </address>
          <div class="footer-socials">${socials}</div>
        </div>
      </div>
    `);

    const button = document.querySelector(".floating-contact-btn");
    if (!button) return;

    // Stop the floating link at the footer without covering its contact links.
    function positionContactButton() {
      const visibleHeight = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
      button.style.setProperty("--footer-in-view", visibleHeight + "px");
    }

    positionContactButton();
    window.addEventListener("scroll", positionContactButton, { passive: true });
    window.addEventListener("resize", positionContactButton);
    window.addEventListener("pageshow", positionContactButton);
    if (typeof ResizeObserver === "function") {
      new ResizeObserver(positionContactButton).observe(document.body);
    }
  });
})();

(function () {
  const navOrder = [
    "index.html",
    "team.html",
    "services.html",
    "therapies.html",
    "problems.html",
    "corporate.html",
    "contact.html"
  ];

  let isTransitioning = false;
  let stopPageSlide;

  function basePath() {
    const path = window.location.pathname;

    if (path.startsWith("/mindful/")) {
      return "/mindful";
    }

    return "";
  }

  function normalizeUrl(value, baseUrl) {
    const url = new URL(value, baseUrl || window.location.href);
    const base = basePath();

    if (url.origin !== window.location.origin) {
      return url.href;
    }

    if (!base) {
      return url.href;
    }

    if (url.pathname.startsWith(base + "/")) {
      return url.href;
    }

    if (
      url.pathname.startsWith("/am/") ||
      url.pathname.startsWith("/en/") ||
      url.pathname.startsWith("/assets/")
    ) {
      url.pathname = base + url.pathname;
      return url.href;
    }

    return url.href;
  }

  function absolutizeLinks(scope, documentUrl) {
    const root = scope || document;

    root.querySelectorAll("a[href], img[src], script[src], link[href], source[src], video[src]").forEach(function (el) {
      const attr = el.hasAttribute("href") ? "href" : "src";
      const value = el.getAttribute(attr);

      if (!value) return;

      if (
        value.startsWith("http://") ||
        value.startsWith("https://") ||
        value.startsWith("mailto:") ||
        value.startsWith("tel:") ||
        value.startsWith("tg:") ||
        value.startsWith("whatsapp:") ||
        value.startsWith("sms:") ||
        value.startsWith("#") ||
        value.startsWith("javascript:") ||
        value.startsWith("data:")
      ) {
        return;
      }

      el.setAttribute(attr, normalizeUrl(value, documentUrl));
    });
  }

  function pageName(value) {
    const url = new URL(normalizeUrl(value), window.location.href);
    let page = url.pathname.split("/").pop();

    if (!page || page === "am" || page === "en" || page === "mindful") {
      page = "index.html";
    }

    return page;
  }

  function isAllowedLink(link) {
    if (!link || !link.href) return false;
    if (document.body.classList.contains("error-page")) return false;
    if (link.classList && link.classList.contains("lang-switch")) return false;
    if (link.target === "_blank") return false;
    if (link.hasAttribute("download")) return false;

    const url = new URL(normalizeUrl(link.href), window.location.href);

    if (url.origin !== window.location.origin) return false;
    if (url.href === window.location.href) return false;
    if (url.hash && (url.pathname === window.location.pathname || link.closest(".footer-nav"))) return false;

    return navOrder.includes(pageName(url.href));
  }

  function bindLinks() {
    document.querySelectorAll(".main-nav a, .footer-nav a").forEach(function (link) {
      if (link.dataset.stableSpaAssetsBound === "1") return;

      link.dataset.stableSpaAssetsBound = "1";

      link.addEventListener("click", function (event) {
        if (event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (!isAllowedLink(link)) return;

        event.preventDefault();
        transitionTo(link.href);
      });
    });
  }

  function setActiveNav(targetHref) {
    const targetPage = pageName(targetHref);

    document.querySelectorAll(".main-nav a").forEach(function (link) {
      link.classList.toggle("active", pageName(link.href) === targetPage);
    });
  }

  function syncHeader(nextDoc, targetHref) {
    const currentHeader = document.querySelector(".site-header");
    const nextHeader = nextDoc.querySelector(".site-header");

    if (!currentHeader || !nextHeader) return;

    absolutizeLinks(nextHeader, targetHref);
    currentHeader.innerHTML = nextHeader.innerHTML;
  }

  function syncPageMetadata(nextDoc) {
    const selector = 'link[rel="canonical"], link[rel="alternate"][hreflang], ' +
      'meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"]';

    document.title = nextDoc.title;
    document.head.querySelectorAll(selector).forEach((element) => element.remove());
    nextDoc.head.querySelectorAll(selector).forEach((element) => {
      document.head.appendChild(element.cloneNode(true));
    });
  }

  // Reserve the tallest menu at the current width, including wrapped translations.
  function sizeServiceGrid() {
    const grid = document.querySelector("body > .services-overview .service-card-grid");
    if (!grid) return;

    const stacked = window.matchMedia("(max-width: 700px)").matches;
    grid.querySelectorAll(".service-card").forEach((card) => {
      if (stacked) card.setAttribute("name", "services");
      else card.removeAttribute("name");
    });

    const measure = grid.cloneNode(true);
    measure.inert = true;
    measure.style.cssText = "position:absolute;visibility:hidden;top:0;left:0";
    measure.style.width = grid.getBoundingClientRect().width + "px";
    const cards = measure.querySelectorAll(".service-card");
    cards.forEach((card) => {
      card.removeAttribute("id");
      card.removeAttribute("name");
      card.open = false;
    });
    grid.after(measure);
    let height = 0;
    cards.forEach((card) => {
      card.open = true;
      height = Math.max(height, measure.getBoundingClientRect().height);
      card.open = false;
    });
    measure.remove();
    grid.style.minHeight = height + "px";
  }

  let serviceResizeFrame;
  window.addEventListener("resize", () => {
    if (serviceResizeFrame) return;
    serviceResizeFrame = requestAnimationFrame(() => {
      serviceResizeFrame = null;
      sizeServiceGrid();
    });
  });

  function initServiceCards() {
    if (!document.querySelector("body > .services-overview")) return;
    sizeServiceGrid();
    document.fonts.ready.then(sizeServiceGrid);
    document.querySelectorAll(".service-card-grid .service-card").forEach((card) => {
      const summary = card.querySelector("summary");
      let openedByHover = false;

      card.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse" && !card.open) {
          card.open = true;
          openedByHover = true;
        }
      });

      function closeAfterHover() {
        if (!openedByHover || card.matches(":hover") || card.contains(document.activeElement)) return;
        if (location.hash === "#" + card.id) return;
        card.open = false;
        openedByHover = false;
      }

      card.addEventListener("pointerleave", closeAfterHover);
      card.addEventListener("focusout", () => setTimeout(closeAfterHover, 0));

      summary.addEventListener("click", () => {
        openedByHover = false;
      });

      card.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && card.open) {
          openedByHover = false;
          card.open = false;
          summary.focus();
        }
      });
    });
    openLinkedServiceCard();
  }

  function openLinkedServiceCard() {
    document.querySelectorAll(".service-card-grid .service-card").forEach((card) => {
      if (location.hash === "#" + card.id) card.open = true;
    });
  }

  function runPageScripts() {
    initServiceCards();

    if (typeof window.mindfulReloadVideos === "function") {
      window.mindfulReloadVideos();
    }

    absolutizeLinks(document, window.location.href);
    bindLinks();

    initContactForm();
  }

  function animatePageContent(previousMain, nextMain, previousBounds, movingForward) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        typeof nextMain.animate !== "function") return;

    const distance = movingForward ? window.innerWidth : -window.innerWidth;
    const timing = { duration: 520, easing: "cubic-bezier(0.35, 0, 0.25, 1)", fill: "both" };
    const exitLayer = document.createElement("div");
    exitLayer.className = "menu-exit-layer";
    exitLayer.setAttribute("aria-hidden", "true");
    exitLayer.inert = true;

    previousMain.style.top = previousBounds.top + "px";
    previousMain.style.left = previousBounds.left + "px";
    previousMain.style.width = previousBounds.width + "px";
    previousMain.querySelectorAll("[id]").forEach((element) => {
      if (document.getElementById(element.id)) element.removeAttribute("id");
    });
    exitLayer.append(previousMain);
    document.body.append(exitLayer);

    const animations = [
      previousMain.animate([{ translate: "0px 0" }, { translate: -distance + "px 0" }], timing)
    ];
    const content = Array.from(nextMain.querySelectorAll(
      ":scope > .container:not(section), :scope > section > .container, :scope > section.container > *"
    ));
    // Services is short enough for the footer to enter the viewport with the cards.
    if (nextMain.matches(".services-overview")) {
      const footer = document.querySelector("body > .site-footer");
      if (footer) content.push(footer);
    }
    content.forEach((element) => {
      animations.push(element.animate(
        [{ translate: distance + "px 0" }, { translate: "0px 0" }],
        timing
      ));
    });

    function cleanup() {
      window.clearTimeout(cleanupTimer);
      animations.forEach((animation) => animation.cancel());
      exitLayer.remove();
      if (stopPageSlide === cleanup) stopPageSlide = undefined;
    }

    // An inactive tab can suspend animation frames.
    const cleanupTimer = window.setTimeout(cleanup, timing.duration + 80);
    stopPageSlide = cleanup;
    Promise.allSettled(animations.map((animation) => animation.finished)).then(cleanup);
  }

  async function transitionTo(targetHref) {
    targetHref = normalizeUrl(targetHref);

    if (isTransitioning) return;
    isTransitioning = true;

    try {
      const currentMain = document.querySelector("main");
      if (!currentMain) throw new Error("current main missing");

      const response = await fetch(targetHref, {
        credentials: "same-origin",
        cache: "no-cache"
      });
      if (!response.ok || response.redirected) throw new Error("full navigation required");

      const nextDoc = new DOMParser().parseFromString(await response.text(), "text/html");
      const nextMain = nextDoc.querySelector("main");
      if (!nextMain) throw new Error("next main missing");
      absolutizeLinks(nextMain, targetHref);

      const movingForward = navOrder.indexOf(pageName(targetHref)) >
        navOrder.indexOf(pageName(window.location.href));

      if (stopPageSlide) stopPageSlide();
      const previousBounds = currentMain.getBoundingClientRect();
      currentMain.replaceWith(nextMain);
      syncHeader(nextDoc, targetHref);
      syncPageMetadata(nextDoc);

      history.pushState({}, "", targetHref);
      setActiveNav(targetHref);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      runPageScripts();
      animatePageContent(currentMain, nextMain, previousBounds, movingForward);
    } catch (error) {
      window.location.href = targetHref;
    } finally {
      isTransitioning = false;
    }
  }

  window.addEventListener("hashchange", openLinkedServiceCard);

  window.addEventListener("popstate", function () {
    window.location.reload();
  });

  document.addEventListener("DOMContentLoaded", function () {
    // The 404 page uses <base> because the requested URL can be nested anywhere.
    if (document.body.classList.contains("error-page")) return;

    absolutizeLinks(document, window.location.href);
    bindLinks();
    setActiveNav(window.location.href);
    initServiceCards();
  });
})();


/* Strict contact form validation */
(function () {
  function isContactForm(form) {
    if (!form) return false;

    return (
      form.id === "contactForm" ||
      form.matches('form[action*="formspree"], form[data-contact-form], form.contact-form')
    );
  }

  function setFieldError(field, message) {
    if (!field) return;

    field.classList.add("is-invalid");
    field.setAttribute("aria-invalid", "true");

    let error = field.parentElement ? field.parentElement.querySelector(".field-error") : null;

    if (!error && field.parentElement) {
      error = document.createElement("div");
      error.className = "field-error";
      field.parentElement.appendChild(error);
    }

    if (error) {
      error.textContent = message;
    }
  }

  function clearErrors(form) {
    form.querySelectorAll(".is-invalid").forEach(function (field) {
      field.classList.remove("is-invalid");
      field.removeAttribute("aria-invalid");
    });

    form.querySelectorAll(".field-error").forEach(function (error) {
      error.textContent = "";
    });
  }

  function validateContactForm(form) {
    clearErrors(form);

    const lang = document.documentElement.lang === "en" ? "en" : "am";

    const messages = {
      am: {
        name: "Անունը պարտադիր է։",
        phone: "Հեռախոսահամարը պարտադիր է։",
        email: "Էլ․ հասցեն պարտադիր է։",
        emailInvalid: "Խնդրում ենք գրել ճիշտ էլ․ հասցե։",
        message: "Հաղորդագրությունը պարտադիր է։"
      },
      en: {
        name: "Name is required.",
        phone: "Phone number is required.",
        email: "Email address is required.",
        emailInvalid: "Please enter a valid email address.",
        message: "Message is required."
      }
    };

    const m = messages[lang];

    const nameField = form.querySelector('[name="name"], #name');
    const phoneField = form.querySelector('[name="phone"], #phone');
    const emailField = form.querySelector('[name="email"], #email');
    const messageField = form.querySelector('[name="message"], #message, textarea');

    const name = nameField ? nameField.value.trim() : "";
    const phone = phoneField ? phoneField.value.trim() : "";
    const email = emailField ? emailField.value.trim() : "";
    const message = messageField ? messageField.value.trim() : "";

    let valid = true;

    if (!name) {
      setFieldError(nameField, m.name);
      valid = false;
    }

    if (!phone) {
      setFieldError(phoneField, m.phone);
      valid = false;
    }

    if (!email) {
      setFieldError(emailField, m.email);
      valid = false;
    } else if (!isValidContactEmail(emailField)) {
      setFieldError(emailField, m.emailInvalid);
      valid = false;
    }

    if (!message) {
      setFieldError(messageField, m.message);
      valid = false;
    }

    if (!valid) {
      const firstInvalid = form.querySelector(".is-invalid");
      if (firstInvalid) {
        firstInvalid.focus({ preventScroll: false });
      }
    }

    return valid;
  }

  document.addEventListener("submit", function (event) {
    const form = event.target;

    if (!isContactForm(form)) return;

    if (!validateContactForm(form)) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      return false;
    }
  }, true);

  document.addEventListener("input", function (event) {
    const field = event.target;
    const form = field && field.form;

    if (!isContactForm(form)) return;

    if (field.value && field.value.trim()) {
      field.classList.remove("is-invalid");
      field.removeAttribute("aria-invalid");

      const error = field.parentElement ? field.parentElement.querySelector(".field-error") : null;
      if (error) {
        error.textContent = "";
      }
    }
  }, true);
})();


/* SPA video reload fix */
(function () {
  function reloadAndPlayVideos(scope) {
    const root = scope || document;

    root.querySelectorAll("video").forEach(function (video) {
      if (video.closest(".menu-exit-layer")) return;
      try {
        video.muted = true;
        video.setAttribute("muted", "");
        video.setAttribute("playsinline", "");
        video.setAttribute("autoplay", "");
        video.setAttribute("loop", "");

        video.querySelectorAll("source").forEach(function (source) {
          const src = source.getAttribute("src");
          if (!src) return;

          const cleanSrc = src.split("?")[0];
          const version = Date.now();

          if (cleanSrc.endsWith(".mp4")) {
            source.setAttribute("src", cleanSrc + "?v=" + version);
          }
        });

        video.load();

        const playPromise = video.play();

        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(function () {});
        }
      } catch (e) {}
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    reloadAndPlayVideos(document);
  });

  window.addEventListener("pageshow", function () {
    reloadAndPlayVideos(document);
  });

  const observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      mutation.addedNodes.forEach(function (node) {
        if (!node || node.nodeType !== 1) return;

        if (node.matches && node.matches("video")) {
          reloadAndPlayVideos(node.parentElement || document);
        }

        if (node.querySelectorAll && node.querySelectorAll("video").length) {
          reloadAndPlayVideos(node);
        }
      });
    });
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  window.mindfulReloadVideos = function () {
    reloadAndPlayVideos(document);
  };
})();

















/* Home FAQ reliable one open final */
(function () {
  function bindReliableFaq() {
    document.querySelectorAll(".home-faq-item").forEach(function (item) {
      const summary = item.querySelector("summary");
      const answer = item.querySelector(".home-faq-answer");

      if (!summary || !answer) return;

      answer.style.maxHeight = "";
      answer.style.height = "";
      answer.style.overflow = "";

      if (item.dataset.reliableFaqBound === "true") return;
      item.dataset.reliableFaqBound = "true";

      summary.addEventListener("click", function () {
        setTimeout(function () {
          if (!item.open) return;

          document.querySelectorAll(".home-faq-item").forEach(function (other) {
            if (other !== item) {
              other.open = false;

              const otherAnswer = other.querySelector(".home-faq-answer");
              if (otherAnswer) {
                otherAnswer.style.maxHeight = "";
                otherAnswer.style.height = "";
                otherAnswer.style.overflow = "";
              }
            }
          });

          answer.style.maxHeight = "";
          answer.style.height = "";
          answer.style.overflow = "";
        }, 0);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", bindReliableFaq);
  window.addEventListener("pageshow", bindReliableFaq);

  const observer = new MutationObserver(function () {
    bindReliableFaq();
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();

/* THERAPY_SIDE_NAV_V2_START */

(function () {
  const navSelector = ".therapy-detail-side-nav";
  const linkSelector = navSelector + ' a[href^="#"]';

  let scrollTicking = false;
  let mutationTimer = null;

  function getHeaderOffset() {
    let offset = 28;

    const header = document.querySelector(".site-header");

    if (header) {
      const headerPosition = window.getComputedStyle(
        header
      ).position;

      if (
        headerPosition === "fixed"
        || headerPosition === "sticky"
      ) {
        offset += Math.ceil(
          header.getBoundingClientRect().height
        );
      }
    }

    /*
      On narrow screens the side navigation is sticky
      above the article. Include its height so section
      titles are not hidden underneath it.
    */
    const sideNavigation = document.querySelector(
      ".therapy-detail-side"
    );

    if (
      sideNavigation
      && window.matchMedia("(max-width: 720px)").matches
      && window.getComputedStyle(sideNavigation).position
        === "sticky"
    ) {
      offset = Math.max(
        offset,
        Math.ceil(
          sideNavigation.getBoundingClientRect().height
        ) + 24
      );
    }

    return offset;
  }

  function getNavigationLinks() {
    return Array.from(
      document.querySelectorAll(linkSelector)
    );
  }

  function getLinkTarget(link) {
    if (!link) {
      return null;
    }

    let hash = "";

    try {
      hash = new URL(
        link.getAttribute("href"),
        window.location.href
      ).hash;
    } catch (error) {
      return null;
    }

    if (!hash || hash === "#") {
      return null;
    }

    const id = decodeURIComponent(
      hash.slice(1)
    );

    return document.getElementById(id);
  }

  function setActiveLink(sectionId) {
    getNavigationLinks().forEach(function (link) {
      const target = getLinkTarget(link);
      const active = Boolean(
        target && target.id === sectionId
      );

      link.classList.toggle(
        "is-active",
        active
      );

      if (active) {
        link.setAttribute(
          "aria-current",
          "location"
        );
      } else {
        link.removeAttribute(
          "aria-current"
        );
      }
    });
  }

  function updateActiveLink() {
    const links = getNavigationLinks();

    if (!links.length) {
      return;
    }

    const targets = links
      .map(getLinkTarget)
      .filter(Boolean);

    if (!targets.length) {
      return;
    }

    const activationLine = getHeaderOffset() + 64;
    let activeTarget = targets[0];

    targets.forEach(function (target) {
      if (
        target.getBoundingClientRect().top
        <= activationLine
      ) {
        activeTarget = target;
      }
    });

    const documentHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight
    );

    const viewportBottom =
      window.scrollY + window.innerHeight;

    if (
      viewportBottom
      >= documentHeight - 8
    ) {
      activeTarget = targets[targets.length - 1];
    }

    setActiveLink(activeTarget.id);
  }

  function scheduleActiveUpdate() {
    if (scrollTicking) {
      return;
    }

    scrollTicking = true;

    window.requestAnimationFrame(function () {
      updateActiveLink();
      scrollTicking = false;
    });
  }

  function smoothScrollToTarget(target) {
    if (!target) {
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const targetTop =
      window.scrollY
      + target.getBoundingClientRect().top
      - getHeaderOffset();

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: reduceMotion ? "auto" : "smooth"
    });

    setActiveLink(target.id);
  }

  document.addEventListener(
    "click",
    function (event) {
      const link = event.target.closest(
        linkSelector
      );

      if (!link) {
        return;
      }

      if (
        event.defaultPrevented
        || event.button !== 0
        || event.metaKey
        || event.ctrlKey
        || event.shiftKey
        || event.altKey
      ) {
        return;
      }

      const target = getLinkTarget(link);

      if (!target) {
        return;
      }

      event.preventDefault();

      smoothScrollToTarget(target);

      const hash = "#" + encodeURIComponent(
        target.id
      );

      history.replaceState(
        history.state,
        "",
        hash
      );
    },
    false
  );

  window.addEventListener(
    "scroll",
    scheduleActiveUpdate,
    { passive: true }
  );

  window.addEventListener(
    "resize",
    scheduleActiveUpdate,
    { passive: true }
  );

  window.addEventListener(
    "pageshow",
    function () {
      window.setTimeout(
        scheduleActiveUpdate,
        40
      );
    }
  );

  document.addEventListener(
    "DOMContentLoaded",
    function () {
      if (window.location.hash) {
        const id = decodeURIComponent(
          window.location.hash.slice(1)
        );

        const target = document.getElementById(id);

        if (target) {
          window.setTimeout(function () {
            const targetTop =
              window.scrollY
              + target.getBoundingClientRect().top
              - getHeaderOffset();

            window.scrollTo({
              top: Math.max(0, targetTop),
              behavior: "auto"
            });

            setActiveLink(target.id);
          }, 40);

          return;
        }
      }

      scheduleActiveUpdate();
    }
  );

  const observer = new MutationObserver(
    function () {
      window.clearTimeout(
        mutationTimer
      );

      mutationTimer = window.setTimeout(
        scheduleActiveUpdate,
        30
      );
    }
  );

  observer.observe(
    document.documentElement,
    {
      childList: true,
      subtree: true
    }
  );
})();

/* THERAPY_SIDE_NAV_V2_END */

/* THERAPY_NAV_NATIVE_STICKY_FINAL_START */

(function () {
  const pageClass = "therapy-detail-page";

  function syncTherapyPageClass() {
    const active = Boolean(
      document.querySelector(
        "main .therapy-detail-side"
      )
    );

    document.documentElement.classList.toggle(
      pageClass,
      active
    );

    if (document.body) {
      document.body.classList.toggle(
        pageClass,
        active
      );
    }
  }

  document.addEventListener(
    "DOMContentLoaded",
    syncTherapyPageClass
  );

  window.addEventListener(
    "pageshow",
    syncTherapyPageClass
  );

  /*
    Нужен для существующего page transition:
    класс обновляется после замены main.
  */
  const observer = new MutationObserver(
    syncTherapyPageClass
  );

  observer.observe(
    document.documentElement,
    {
      childList: true,
      subtree: true
    }
  );

  syncTherapyPageClass();
})();

/* THERAPY_NAV_NATIVE_STICKY_FINAL_END */
