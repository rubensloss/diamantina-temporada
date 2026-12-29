/* ==========================================================================
   ESTADIA DIAMANTINA — Interatividade, Galerias & Motor de Reserva WhatsApp
   ========================================================================== */
(function () {
  const cfg = window.SITE_CONFIG;
  const props = window.PROPERTIES;
  const exps = window.EXPERIENCES;

  // Format YYYY-MM-DD -> DD/MM/YYYY
  function fmtDate(val) {
    if (!val) return "A definir";
    const [y, m, d] = val.split("-");
    return d && m && y ? `${d}/${m}/${y}` : val;
  }

  // Build WhatsApp URL with pre-filled Portuguese reservation message
  function openWhatsApp(message) {
    const url = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // Default check-in/check-out = next Friday -> Sunday
  function getDefaultDates() {
    const now = new Date();
    const day = now.getDay();
    const daysToFri = (5 - day + 7) % 7 || 7;
    const fri = new Date(now);
    fri.setDate(now.getDate() + daysToFri);
    const sun = new Date(fri);
    sun.setDate(fri.getDate() + 2);
    const iso = (dt) => dt.toISOString().split("T")[0];
    return { checkin: iso(fri), checkout: iso(sun) };
  }

  // 1. Sticky Header Scroll State
  const header = document.getElementById("siteHeader");
  function syncHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 56);
  }
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  // 2. Hero Crossfade Slideshow
  const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
  const heroDots = Array.from(document.querySelectorAll(".hero-dot"));
  let heroIdx = 0;
  function setHeroSlide(idx) {
    heroIdx = idx % heroSlides.length;
    heroSlides.forEach((el, i) => el.classList.toggle("active", i === heroIdx));
    heroDots.forEach((el, i) => el.classList.toggle("active", i === heroIdx));
  }
  heroDots.forEach((dot, i) => dot.addEventListener("click", () => setHeroSlide(i)));
  if (heroSlides.length > 1) {
    setInterval(() => setHeroSlide(heroIdx + 1), 6500);
  }

  // 3. Full-Screen Navigation Drawer
  const drawer = document.getElementById("navDrawer");
  const openMenuBtn = document.getElementById("openMenuBtn");
  const closeMenuBtn = document.getElementById("closeMenuBtn");

  function toggleDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
  }
  openMenuBtn?.addEventListener("click", () => toggleDrawer(true));
  closeMenuBtn?.addEventListener("click", () => toggleDrawer(false));
  drawer?.querySelectorAll("a[href^='#']").forEach((a) =>
    a.addEventListener("click", () => toggleDrawer(false))
  );

  // Populate drawer quick house buttons
  const drawerHouses = document.getElementById("drawerHouses");
  if (drawerHouses) {
    drawerHouses.innerHTML = props
      .map(
        (p) =>
          `<button type="button" data-open-prop="${p.id}">→ ${p.name} (${p.guestsLabel})</button>`
      )
      .join("");
  }

  // 4. Hero Booking Bar (Evva Style)
  const defaults = getDefaultDates();
  const heroIn = document.getElementById("heroCheckin");
  const heroOut = document.getElementById("heroCheckout");
  const heroGuests = document.getElementById("heroGuests");
  const heroHouse = document.getElementById("heroHouse");
  const heroForm = document.getElementById("heroBookingForm");

  if (heroIn) heroIn.value = defaults.checkin;
  if (heroOut) heroOut.value = defaults.checkout;
  if (heroHouse) {
    props.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.name;
      opt.textContent = `${p.name} (${p.guestsLabel})`;
      heroHouse.appendChild(opt);
    });
  }

  heroForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const house = heroHouse?.value || "Ainda não escolhi (pode me indicar a melhor opção)";
    const msg =
      `Olá Agnaldo! Vim pelo site ${cfg.brandName} e gostaria de consultar disponibilidade:\n\n` +
      `• Hospedagem: ${house}\n` +
      `• Chegada: ${fmtDate(heroIn?.value)}\n` +
      `• Partida: ${fmtDate(heroOut?.value)}\n` +
      `• Hóspedes: ${heroGuests?.value || "A confirmar"}\n\n` +
      `Pode me confirmar se há disponibilidade e o valor direto?`;
    openWhatsApp(msg);
  });

  // 5. Render the 6 Property Cards + Category Filters
  const propsGrid = document.getElementById("propertiesGrid");
  if (propsGrid) {
    propsGrid.innerHTML = props
      .map((p) => {
        const specs = [
          p.guestsLabel,
          p.rooms,
          p.baths,
          p.garage ? "Garagem" : null,
          p.petFriendly ? "Aceita Pet" : null,
          p.towelsIncluded ? "Toalhas inclusas" : null,
        ]
          .filter(Boolean)
          .join(" · ");
        return `
        <article class="prop-card" data-prop-id="${p.id}" data-category="${p.category}" data-garage="${p.garage}" data-pet="${p.petFriendly}">
          <div class="prop-card-media">
            <img class="prop-card-img" src="${p.cover}" alt="${p.name} — Diamantina MG" style="object-position: ${p.coverPosition || "center center"};" loading="lazy">
            <div class="prop-card-top">
              <span class="prop-tag">${p.badge}</span>
              <div class="prop-logo-badge">
                <img src="${p.logoDark}" alt="Logo ${p.name}" loading="lazy">
              </div>
            </div>
            <span class="prop-photo-pill">${p.photos.length} fotos</span>
          </div>
          <div class="prop-card-bottom">
            <h3 class="prop-card-name">${p.name}</h3>
            <div class="prop-card-specs">${specs}</div>
            <p class="prop-card-desc">${p.shortDesc}</p>
            <div class="prop-card-actions">
              <span class="prop-card-cta">Ver hospedagem &amp; fotos →</span>
              <span class="prop-photo-count">Galeria completa</span>
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  // Filter logic
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      document.querySelectorAll(".prop-card").forEach((card) => {
        let show = true;
        if (f === "cidade") show = card.dataset.category === "cidade";
        else if (f === "rural") show = card.dataset.category === "rural";
        else if (f === "garage") show = card.dataset.garage === "true";
        else if (f === "pet") show = card.dataset.pet === "true";
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // 6. Render "Viva Diamantina" Editorial Carousel
  const expTrack = document.getElementById("expTrack");
  if (expTrack) {
    expTrack.innerHTML = exps
      .map(
        (item) => `
      <article class="exp-card">
        <div class="exp-card-media">
          <img src="${item.img}" alt="${item.title} — Diamantina MG" loading="lazy">
        </div>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
      </article>`
      )
      .join("");
  }
  document.getElementById("expPrev")?.addEventListener("click", () => {
    expTrack?.scrollBy({ left: -(expTrack.clientWidth * 0.55), behavior: "smooth" });
  });
  document.getElementById("expNext")?.addEventListener("click", () => {
    expTrack?.scrollBy({ left: expTrack.clientWidth * 0.55, behavior: "smooth" });
  });

  // 7. Full Boutique Property Detail Modal & Gallery
  const modal = document.getElementById("propModal");
  const modalClose = document.getElementById("modalClose");
  const modalLogo = document.getElementById("modalLogo");
  const modalTitle = document.getElementById("modalTitle");
  const modalLocation = document.getElementById("modalLocation");
  const modalMainImg = document.getElementById("modalMainImg");
  const modalCounter = document.getElementById("modalCounter");
  const modalThumbs = document.getElementById("modalThumbs");
  const modalBadges = document.getElementById("modalBadges");
  const modalDesc = document.getElementById("modalDesc");
  const modalHighlights = document.getElementById("modalHighlights");
  const modalMapLink = document.getElementById("modalMapLink");
  const modalIn = document.getElementById("modalCheckin");
  const modalOut = document.getElementById("modalCheckout");
  const modalGuests = document.getElementById("modalGuests");
  const modalReserveBtn = document.getElementById("modalReserveBtn");

  let activeProp = null;
  let activePhotoIdx = 0;

  function renderModalPhoto(idx) {
    if (!activeProp) return;
    const total = activeProp.photos.length;
    activePhotoIdx = (idx + total) % total;
    modalMainImg.src = activeProp.photos[activePhotoIdx];
    modalMainImg.alt = `${activeProp.name} — foto ${activePhotoIdx + 1}`;
    modalCounter.textContent = `${activePhotoIdx + 1} / ${total}`;
    modalThumbs.querySelectorAll(".gallery-thumb").forEach((t, i) => {
      t.classList.toggle("active", i === activePhotoIdx);
    });
  }

  function openPropertyModal(propId) {
    const p = props.find((item) => item.id === propId);
    if (!p || !modal) return;
    activeProp = p;
    activePhotoIdx = 0;

    modalLogo.src = p.logoLight;
    modalLogo.alt = `Logo ${p.name}`;
    modalTitle.textContent = p.name;
    modalLocation.textContent = p.location;
    modalDesc.textContent = p.fullDesc;

    const badges = [
      p.guestsLabel,
      p.rooms,
      p.baths,
      "Wi-Fi incluso",
      p.garage ? "Com garagem" : "Sem garagem interna",
      p.petFriendly ? "Aceita pet (c/ taxa)" : "Consultar sobre pets",
      p.towelsIncluded ? "Roupa de cama e toalhas inclusas" : "Roupa de cama inclusa",
    ];
    modalBadges.innerHTML = badges.map((b) => `<span class="modal-badge">${b}</span>`).join("");
    modalHighlights.innerHTML = p.highlights.map((h) => `<li>${h}</li>`).join("");
    modalMapLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapsQuery)}`;

    modalThumbs.innerHTML = p.photos
      .map(
        (src, i) =>
          `<button type="button" class="gallery-thumb ${i === 0 ? "active" : ""}" data-photo-idx="${i}" aria-label="Foto ${i + 1}">
            <img src="${src}" alt="${p.name} miniatura ${i + 1}" loading="lazy">
          </button>`
      )
      .join("");
    modalThumbs.querySelectorAll(".gallery-thumb").forEach((btn) =>
      btn.addEventListener("click", () => renderModalPhoto(Number(btn.dataset.photoIdx)))
    );

    if (modalIn) modalIn.value = heroIn?.value || defaults.checkin;
    if (modalOut) modalOut.value = heroOut?.value || defaults.checkout;
    if (modalGuests) modalGuests.value = "5 a 6 pessoas";

    renderModalPhoto(0);
    toggleDrawer(false);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
  }

  function closePropertyModal() {
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  document.getElementById("modalPrev")?.addEventListener("click", () => renderModalPhoto(activePhotoIdx - 1));
  document.getElementById("modalNext")?.addEventListener("click", () => renderModalPhoto(activePhotoIdx + 1));
  modalClose?.addEventListener("click", closePropertyModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closePropertyModal();
  });

  modalReserveBtn?.addEventListener("click", () => {
    if (!activeProp) return;
    const msg =
      `Olá Agnaldo! Gostei da *${activeProp.name}* no site ${cfg.brandName} e gostaria de consultar reserva:\n\n` +
      `• Hospedagem: ${activeProp.name}\n` +
      `• Chegada: ${fmtDate(modalIn?.value)}\n` +
      `• Partida: ${fmtDate(modalOut?.value)}\n` +
      `• Hóspedes: ${modalGuests?.value || "A confirmar"}\n\n` +
      `Está disponível nessas datas?`;
    openWhatsApp(msg);
  });

  // Global delegation for opening any property modal
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".prop-card");
    if (card) {
      openPropertyModal(card.dataset.propId);
      return;
    }
    const trigger = e.target.closest("[data-open-prop]");
    if (trigger) {
      openPropertyModal(trigger.dataset.openProp);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modal?.classList.contains("open")) closePropertyModal();
      else if (drawer?.classList.contains("open")) toggleDrawer(false);
    } else if (modal?.classList.contains("open")) {
      if (e.key === "ArrowLeft") renderModalPhoto(activePhotoIdx - 1);
      if (e.key === "ArrowRight") renderModalPhoto(activePhotoIdx + 1);
    }
  });

  // 8. Quick 30-Second Reservation Builder (Ônix & Ouro Section)
  const qrHousesWrap = document.getElementById("qrHouses");
  const qrOccasionsWrap = document.getElementById("qrOccasions");
  const qrEventBar = document.getElementById("qrEventBar");
  const qrEventInfo = document.getElementById("qrEventInfo");
  const qrVesperataWrap = document.getElementById("qrVesperataWrap");
  const qrVesperataDate = document.getElementById("qrVesperataDate");
  const qrIn = document.getElementById("qrCheckin");
  const qrOut = document.getElementById("qrCheckout");
  const qrGuests = document.getElementById("qrGuests");
  const qrPet = document.getElementById("qrPet");
  const qrSummaryText = document.getElementById("qrSummaryText");
  const qrSendBtn = document.getElementById("qrSendBtn");
  const events2027 = window.EVENTS_2027;

  let qrSelectedHouse = "Sítio Candeias (até 13 hóspedes)";
  let qrSelectedOccasion = "Fim de semana";

  if (qrIn) qrIn.value = defaults.checkin;
  if (qrOut) qrOut.value = defaults.checkout;

  if (qrVesperataDate && events2027?.vesperataDates) {
    qrVesperataDate.innerHTML = events2027.vesperataDates
      .map((d, idx) => `<option value="${idx}">${d.label}</option>`)
      .join("");
    qrVesperataDate.addEventListener("change", () => {
      const picked = events2027.vesperataDates[Number(qrVesperataDate.value)];
      if (picked) {
        if (qrIn) qrIn.value = picked.checkin;
        if (qrOut) qrOut.value = picked.checkout;
        updateQrSummary();
      }
    });
  }

  function applyOccasionPreset(occasion) {
    if (!qrEventBar || !qrEventInfo || !qrVesperataWrap) return;
    if (occasion === "Carnaval 2027" && events2027?.carnaval) {
      if (qrIn) qrIn.value = events2027.carnaval.checkin;
      if (qrOut) qrOut.value = events2027.carnaval.checkout;
      qrEventBar.hidden = false;
      qrVesperataWrap.hidden = true;
      qrEventInfo.innerHTML =
        `<strong>Carnaval 2027 selecionado:</strong> 05/02/2027 (sexta) a 10/02/2027 (quarta de cinzas) — você pode ajustar as datas abaixo se desejar.`;
    } else if (occasion === "Vesperata 2027" && events2027?.vesperataDates?.length) {
      const idx = Number(qrVesperataDate?.value || 0);
      const picked = events2027.vesperataDates[idx] || events2027.vesperataDates[0];
      if (qrIn) qrIn.value = picked.checkin;
      if (qrOut) qrOut.value = picked.checkout;
      qrEventBar.hidden = false;
      qrVesperataWrap.hidden = false;
      qrEventInfo.innerHTML =
        `<strong>Calendário oficial da Vesperata 2027:</strong> 20 sábados de abril a outubro. Selecione abaixo o fim de semana desejado:`;
    } else {
      qrEventBar.hidden = true;
      qrVesperataWrap.hidden = true;
      if (qrIn && qrIn.value.startsWith("2027-")) qrIn.value = defaults.checkin;
      if (qrOut && qrOut.value.startsWith("2027-")) qrOut.value = defaults.checkout;
    }
  }

  if (qrHousesWrap) {
    const options = [
      ...props.map((p) => `${p.name} (${p.guestsLabel})`),
      "Ainda não sei — quero indicação",
    ];
    qrHousesWrap.innerHTML = options
      .map(
        (label, i) =>
          `<button type="button" class="qr-chip ${i === 0 ? "active" : ""}" data-qr-house="${label}">${label}</button>`
      )
      .join("");
    qrHousesWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-qr-house]");
      if (!btn) return;
      qrHousesWrap.querySelectorAll(".qr-chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      qrSelectedHouse = btn.dataset.qrHouse;
      updateQrSummary();
    });
  }

  qrOccasionsWrap?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qr-occasion]");
    if (!btn) return;
    qrOccasionsWrap.querySelectorAll(".qr-chip").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    qrSelectedOccasion = btn.dataset.qrOccasion;
    applyOccasionPreset(qrSelectedOccasion);
    updateQrSummary();
  });

  function updateQrSummary() {
    if (!qrSummaryText) return;
    const petTxt = qrPet?.value === "Sim" ? " · Com pet" : "";
    let occLabel = qrSelectedOccasion;
    if (qrSelectedOccasion === "Vesperata 2027" && qrVesperataDate && events2027?.vesperataDates) {
      const picked = events2027.vesperataDates[Number(qrVesperataDate.value)];
      if (picked) occLabel = `Vesperata 2027 (${picked.label})`;
    }
    qrSummaryText.innerHTML =
      `<strong>${qrSelectedHouse}</strong> · ${occLabel}<br>` +
      `${fmtDate(qrIn?.value)} a ${fmtDate(qrOut?.value)} · ${qrGuests?.value || "6 pessoas"}${petTxt} — envio direto sem comissão.`;
  }
  [qrIn, qrOut, qrGuests, qrPet].forEach((el) => el?.addEventListener("change", updateQrSummary));
  updateQrSummary();

  qrSendBtn?.addEventListener("click", () => {
    let occText = qrSelectedOccasion;
    if (qrSelectedOccasion === "Vesperata 2027" && qrVesperataDate && events2027?.vesperataDates) {
      const picked = events2027.vesperataDates[Number(qrVesperataDate.value)];
      if (picked) occText = `Vesperata 2027 — ${picked.label}`;
    }
    const msg =
      `Olá Agnaldo! Montei meu pedido de reserva pelo site ${cfg.brandName}:\n\n` +
      `• Hospedagem: ${qrSelectedHouse}\n` +
      `• Ocasião: ${occText}\n` +
      `• Chegada: ${fmtDate(qrIn?.value)}\n` +
      `• Partida: ${fmtDate(qrOut?.value)}\n` +
      `• Hóspedes: ${qrGuests?.value || "A confirmar"}\n` +
      `• Levar pet: ${qrPet?.value || "Não"}\n\n` +
      `Pode me confirmar disponibilidade e valor para reserva direta?`;
    openWhatsApp(msg);
  });

  // Sitio Event Direct Button
  document.getElementById("sitioEventBtn")?.addEventListener("click", () => {
    const msg =
      `Olá Agnaldo! Vi o *Sítio Candeias* no site ${cfg.brandName} e gostaria de orçamento para fim de semana / evento em família (churrasqueira, área externa e hospedagem). Quais datas vocês têm livres?`;
    openWhatsApp(msg);
  });

  // Populate Footer quick house links
  const footerHouses = document.getElementById("footerHouses");
  if (footerHouses) {
    footerHouses.innerHTML = props
      .map(
        (p) =>
          `<li><button type="button" data-open-prop="${p.id}">${p.name} · ${p.guestsLabel}</button></li>`
      )
      .join("");
  }
})();
