const products = window.AMUI_PRODUCTS;
    if (!Array.isArray(products)) throw new Error("No se pudo cargar el catálogo de productos AMUI.");
    const campaign = window.AMUI_CAMPAIGN;
    const productGrid = document.querySelector("#product-grid");
    const campaignProductGrid = document.querySelector("#campaign-products");
    const emptyState = document.querySelector("#catalog-empty");
    const productModal = document.querySelector("#product-modal");
    const searchInput = document.querySelector("#search");
    const categoryFilter = document.querySelector("#category");
    const pesoFormat = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
    const catalogCount = document.querySelector("#catalog-count");
    const categoryOrder = [...categoryFilter.options].slice(1).map((option) => option.value);
    const cartDialog = document.querySelector("#cart-dialog");
    const orderDateInput = document.querySelector("#order-date");
    const campaignOrderDateInput = document.querySelector("#campaign-order-date");
    const cart = new Map();
    let modalProduct = null;
    let modalVariantIndex = null;
    let catalogBombonPhotoTimer = null;
    let showcaseBombonPhotoTimer = null;
    const photoChangeIds = new WeakMap();

    const argentinaDateFormatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Argentina/Cordoba",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
    const formatDateInArgentina = (date = new Date()) => {
      const parts = Object.fromEntries(
        argentinaDateFormatter.formatToParts(date).map(({ type, value }) => [type, value])
      );
      return `${parts.year}-${parts.month}-${parts.day}`;
    };
    const addCalendarDays = (dateString, days) => {
      const [year, month, day] = dateString.split("-").map(Number);
      const date = new Date(Date.UTC(year, month - 1, day + days));
      return date.toISOString().slice(0, 10);
    };
    const formatDateForDisplay = (dateString, options) => new Intl.DateTimeFormat("es-AR", {
      ...options,
      timeZone: "UTC"
    }).format(new Date(`${dateString}T12:00:00Z`));
    const campaignDeadlineText = () => `Reservas de Año Nuevo hasta el ${formatDateForDisplay(campaign.reservationDeadline, {
      day: "numeric",
      month: "long",
      year: "numeric"
    })}.`;
    const isCampaignReservationOpen = () => Boolean(
      campaignActive
      && (!campaign.reservationDeadline || formatDateInArgentina() <= campaign.reservationDeadline)
    );
    const getCampaignMinimumDate = () => {
      const fourDayMinimum = addCalendarDays(formatDateInArgentina(), 4);
      if (fourDayMinimum < campaign.deliveryStartDate) return campaign.deliveryStartDate;
      return fourDayMinimum > campaign.deliveryDate ? campaign.deliveryDate : fourDayMinimum;
    };
    const isValidCampaignDeliveryDate = (dateString) => Boolean(
      isCampaignReservationOpen()
      && dateString >= getCampaignMinimumDate()
      && dateString <= campaign.deliveryDate
    );

    function transitionProductPhoto(image, src, alt) {
      const changeId = (photoChangeIds.get(image) ?? 0) + 1;
      photoChangeIds.set(image, changeId);
      if (image.getAttribute("src") === src || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        image.src = src;
        image.alt = alt;
        image.classList.remove("is-transitioning");
        return;
      }

      const nextImage = new Image();
      nextImage.onload = () => {
        if (photoChangeIds.get(image) !== changeId) return;
        image.classList.add("is-transitioning");
        window.setTimeout(() => {
          if (photoChangeIds.get(image) !== changeId) return;
          image.src = src;
          image.alt = alt;
          window.requestAnimationFrame(() => image.classList.remove("is-transitioning"));
        }, 180);
      };
      nextImage.onerror = () => {
        if (photoChangeIds.get(image) !== changeId) return;
        image.src = src;
        image.alt = alt;
        image.classList.remove("is-transitioning");
      };
      nextImage.src = src;
    }

    const campaignToday = formatDateInArgentina();
    const campaignActive = Boolean(
      campaign?.enabled
      && campaignToday >= campaign.startsAt
      && campaignToday <= campaign.endsAt
    );
    if (campaignActive) {
      const sparkColors = ["#fff7d1", "#ffe17a", "#ffd04a", "#ffba1f", "#fff0a6"];
      document.querySelectorAll(".campaign-firework").forEach((firework, burstIndex) => {
        const particles = document.createDocumentFragment();
        const particleCount = 16;
        for (let index = 0; index < particleCount; index += 1) {
          const angle = (Math.PI * 2 * index / particleCount) + burstIndex * 0.19 + (index % 3) * 0.04;
          const distance = 28 + (index % 4) * 6;
          const x = Math.cos(angle) * distance;
          const y = Math.sin(angle) * distance;
          const particle = document.createElement("span");
          particle.className = "campaign-firework-particle";
          particle.style.setProperty("--spark-x", `${x.toFixed(1)}px`);
          particle.style.setProperty("--spark-y", `${y.toFixed(1)}px`);
          particle.style.setProperty("--spark-fall-x", `${(x + Math.sin(angle) * 9).toFixed(1)}px`);
          particle.style.setProperty("--spark-fall-y", `${(y + 22 + (index % 4) * 5).toFixed(1)}px`);
          particle.style.setProperty("--spark-size", `${[2, 3, 4, 3, 2, 5][index % 6]}px`);
          particle.style.setProperty("--spark-tail", `${5 + (index % 3) * 3}px`);
          particle.style.setProperty("--spark-angle", `${((angle * 180 / Math.PI) + 180).toFixed(1)}deg`);
          particle.style.setProperty("--spark-color", sparkColors[(index + burstIndex) % sparkColors.length]);
          particle.style.setProperty("--spark-delay", `${(index % 4) * 0.025}s`);
          particles.append(particle);
        }
        firework.append(particles);
      });
    }
    const showCampaignCategory = Boolean(
      campaignActive && campaign.products.some((product) => product.showInCatalog !== false)
    );
    const campaignCategoryOption = document.querySelector("#campaign-category");
    if (showCampaignCategory) campaignCategoryOption.hidden = false;
    else campaignCategoryOption.remove();
    const campaignReservationOpen = isCampaignReservationOpen();
    const metaDescription = document.querySelector('meta[name="description"]');
    const openGraphTitle = document.querySelector('meta[property="og:title"]');
    const openGraphDescription = document.querySelector('meta[property="og:description"]');
    if (campaignActive) {
      document.querySelector("#campaign-ribbon").hidden = false;
      document.querySelector("#campaign-ribbon-message").textContent = campaignReservationOpen
        ? campaign.reservationMessage
        : campaign.reservationsClosedMessage;
      document.querySelector("#campaign-nav-link").hidden = false;
      document.querySelector("#especial-ano-nuevo").hidden = false;
      document.title = campaign.seoTitle;
      metaDescription.content = campaign.seoDescription;
      openGraphTitle.content = campaign.seoTitle;
      openGraphDescription.content = campaign.seoDescription;
      const campaignCategory = document.querySelector("#campaign-category");
      if (campaignCategory) {
        campaignCategory.value = campaign.category;
        campaignCategory.textContent = campaign.category;
      }
      document.querySelector("#campaign-showcase-title").textContent = campaign.showcaseTitle;
      if (campaign.reservationDeadline) {
        const deadlineNote = document.querySelector("#campaign-deadline");
        deadlineNote.textContent = campaignReservationOpen
          ? campaignDeadlineText()
          : `${campaign.reservationsClosedMessage} ${campaignDeadlineText()}`;
        deadlineNote.hidden = false;
      }
    } else {
      document.title = campaign?.defaultSeoTitle ?? "Pastelería artesanal en Río Cuarto | AMUI";
      metaDescription.content = campaign?.defaultSeoDescription
        ?? "Productos artesanales dulces y salados en Río Cuarto. Consultá disponibilidad y pedí por WhatsApp a AMUI.";
      openGraphTitle.content = document.title;
      openGraphDescription.content = metaDescription.content;
    }

    function updateOrderDateConstraints() {
      const today = formatDateInArgentina();
      const minimumOrderDate = addCalendarDays(today, 4);
      orderDateInput.min = minimumOrderDate;
      document.querySelector("#order-date-hint").textContent =
        `Elegí una fecha a partir del ${formatDateForDisplay(minimumOrderDate, { weekday: "long", day: "numeric", month: "long" })} (con 4 días de anticipación).`;
      const campaignMinimumDate = getCampaignMinimumDate();
      campaignOrderDateInput.min = campaignMinimumDate;
      campaignOrderDateInput.max = campaign.deliveryDate;
      if (!campaignOrderDateInput.value) campaignOrderDateInput.value = campaign.deliveryDate;
      const campaignDeliveryDates = campaignMinimumDate === campaign.deliveryDate
        ? `Entrega o retiro el ${formatDateForDisplay(campaign.deliveryDate, { day: "numeric", month: "long", year: "numeric" })}.`
        : `Entrega o retiro entre el ${formatDateForDisplay(campaignMinimumDate, { day: "numeric", month: "long" })} y el ${formatDateForDisplay(campaign.deliveryDate, { day: "numeric", month: "long", year: "numeric" })}.`;
      document.querySelector("#campaign-order-date-hint").textContent = isCampaignReservationOpen()
        ? `${campaignDeadlineText()} ${campaignDeliveryDates}`
        : `${campaign.reservationsClosedMessage} ${campaignDeadlineText()}`;
    }
    updateOrderDateConstraints();

    function alignCampaignDescriptionRows(grid) {
      if (!grid || grid.hidden || !grid.children.length) return;
      const cards = [...grid.querySelectorAll(".campaign-product-card")];
      cards.forEach((card) => {
        card.querySelector(".product-info h3")?.style.removeProperty("min-height");
        card.querySelector(".product-info p")?.style.removeProperty("min-height");
      });
      const columns = Math.max(1, getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length);
      for (let start = 0; start < cards.length; start += columns) {
        const rowCards = cards.slice(start, start + columns);
        ["h3", "p"].forEach((selector) => {
          const elements = rowCards
            .map((card) => card.querySelector(`.product-info ${selector}`))
            .filter(Boolean);
          if (!elements.length) return;
          const rowHeight = Math.max(...elements.map((element) => element.getBoundingClientRect().height));
          elements.forEach((element) => {
            element.style.minHeight = `${rowHeight}px`;
          });
        });
      }
    }

    function renderProducts() {
      window.clearInterval(catalogBombonPhotoTimer);
      catalogBombonPhotoTimer = null;
      const searchTerm = searchInput.value.trim().toLocaleLowerCase("es-AR");
      const category = categoryFilter.value;
      const matchingProducts = products.filter((product) => {
        if (product.campaign && !campaignActive) return false;
        if (product.showInCatalog === false) return false;
        const searchableText = `${product.name} ${product.description} ${product.cardDescription ?? ""}`.toLocaleLowerCase("es-AR");
        return (!searchTerm || searchableText.includes(searchTerm))
          && (!category || product.category === category);
      }).sort((first, second) => {
        const categoryDifference =
          categoryOrder.indexOf(first.category) - categoryOrder.indexOf(second.category);
        if (categoryDifference !== 0) return categoryDifference;

        const shouldSortByPrice = first.category === "Budines" || first.category === "Galletitas";
        if (shouldSortByPrice) {
          const firstPrice = Number.isFinite(first.price) ? first.price : Infinity;
          const secondPrice = Number.isFinite(second.price) ? second.price : Infinity;
          const priceDifference = firstPrice - secondPrice;
          if (priceDifference !== 0) return priceDifference;
        }

        return first.id - second.id;
      });

      emptyState.hidden = matchingProducts.length > 0 || !searchTerm;
      productGrid.hidden = matchingProducts.length === 0;
      catalogCount.textContent = `${matchingProducts.length} ${matchingProducts.length === 1 ? "producto" : "productos"} · La disponibilidad y los pedidos se confirman por WhatsApp.`;
      productGrid.replaceChildren();
      matchingProducts.forEach((product) => {
        const card = document.createElement("article");
        card.className = "product-card";
        if (product.campaign) card.classList.add("campaign-product-card");
        const photos = product.photos?.length ? product.photos : product.photo ? [product.photo] : [];
        const photoPositions = product.photoPositions ?? photos.map(() => product.photoPosition ?? "center");
        let currentPhotoIndex = 0;
        let carouselPosition = null;
        const carousel = document.createElement("div");
        carousel.className = "product-carousel";
        const detailButton = document.createElement("button");
        detailButton.className = "product-image";
        detailButton.type = "button";
        detailButton.setAttribute("aria-label", `Ver detalle de ${product.name}`);
        const image = photos.length ? document.createElement("img") : null;
        if (image) {
          image.src = photos[currentPhotoIndex];
          image.alt = product.photoAlts?.[currentPhotoIndex] ?? product.photoAlt ?? `Foto de ${product.name}`;
          image.loading = "lazy";
          image.style.setProperty("--image-position", photoPositions[currentPhotoIndex] ?? "center");
          detailButton.append(image);
        } else {
          detailButton.classList.add("product-image-missing");
          detailButton.textContent = "Fotografía próximamente";
        }
        const showPhoto = (index) => {
          if (!image || !photos.length) return;
          currentPhotoIndex = (index + photos.length) % photos.length;
          transitionProductPhoto(
            image,
            photos[currentPhotoIndex],
            product.photoAlts?.[currentPhotoIndex] ?? product.photoAlt ?? `Foto de ${product.name}`
          );
          image.style.setProperty("--image-position", photoPositions[currentPhotoIndex] ?? "center");
          if (carouselPosition) carouselPosition.textContent = `${currentPhotoIndex + 1} / ${photos.length}`;
        };
        detailButton.addEventListener("click", () => openProduct(product, currentPhotoIndex, getVariant()));
        carousel.append(detailButton);

        if (photos.length > 1 && image) {
          const previousButton = document.createElement("button");
          previousButton.className = "carousel-control carousel-previous";
          previousButton.type = "button";
          previousButton.setAttribute("aria-label", `Foto anterior de ${product.name}`);
          previousButton.textContent = "‹";
          const nextButton = document.createElement("button");
          nextButton.className = "carousel-control carousel-next";
          nextButton.type = "button";
          nextButton.setAttribute("aria-label", `Foto siguiente de ${product.name}`);
          nextButton.textContent = "›";
          carouselPosition = document.createElement("span");
          carouselPosition.className = "carousel-position";
          carouselPosition.setAttribute("aria-live", "polite");
          previousButton.addEventListener("click", () => showPhoto(currentPhotoIndex - 1));
          nextButton.addEventListener("click", () => showPhoto(currentPhotoIndex + 1));
          showPhoto(currentPhotoIndex);
          carousel.append(previousButton, nextButton, carouselPosition);
        }

        const info = document.createElement("div");
        info.className = "product-info";
        const title = document.createElement("h3");
        title.textContent = product.name;
        const description = document.createElement("p");
        const variantSelect = product.variants ? document.createElement("select") : null;
        const variantSlot = document.createElement("div");
        variantSlot.className = "product-variant-slot";
        if (variantSelect) {
          variantSelect.className = "field product-variant";
          variantSelect.setAttribute("aria-label", `Elegir opción para ${product.name}`);
          product.variants.forEach((variant, index) => {
            const option = document.createElement("option");
            option.value = String(index);
            option.textContent = variant.label;
            variantSelect.append(option);
          });
          variantSlot.append(variantSelect);
        }
        const getVariant = () => variantSelect ? product.variants[Number(variantSelect.value)] : null;
        const reservationNote = product.campaign && campaign.reservationDeadline
          ? document.createElement("span")
          : null;
        if (reservationNote) {
          reservationNote.className = "campaign-deadline";
          reservationNote.textContent = campaignDeadlineText();
        }
        const renderDescription = () => {
          const variant = getVariant();
          const presentation = variant?.presentation ?? (!variant ? product.presentation : "");
          description.textContent = [product.cardDescription ?? product.description, presentation].filter(Boolean).join(" ");
          if (reservationNote) description.append(" ", reservationNote);
          price.textContent = Number.isFinite(variant?.price ?? product.price)
            ? pesoFormat.format(variant?.price ?? product.price)
            : "Consultar precio";
          if (Number.isInteger(variant?.photoIndex)) showPhoto(variant.photoIndex);
        };
        const meta = document.createElement("div");
        meta.className = "product-meta";
        const price = document.createElement("span");
        price.className = "product-price";
        if (variantSelect) {
          variantSelect.addEventListener("change", renderDescription);
        }
        const tags = document.createElement("div");
        tags.className = "tag-list";
        const categoryTag = document.createElement("span");
        categoryTag.className = "tag";
        categoryTag.textContent = product.category;
        tags.append(categoryTag);
        meta.append(price, tags);
        const addButton = document.createElement("button");
        addButton.className = "button product-add";
        addButton.type = "button";
        addButton.textContent = product.campaign && !isCampaignReservationOpen() ? "Reservas cerradas" : "Agregar al carrito";
        addButton.disabled = product.campaign && !isCampaignReservationOpen();
        addButton.addEventListener("click", () => {
          const variantIndex = variantSelect ? Number(variantSelect.value) : null;
          addToCart(product, variantIndex);
        });
        info.append(title, description, variantSlot);
        info.append(meta);
        info.append(addButton);
        renderDescription();
        card.append(carousel, info);
        productGrid.append(card);
        if (
          product.id === 34
          && photos.length > 1
          && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          catalogBombonPhotoTimer = window.setInterval(() => showPhoto(currentPhotoIndex + 1), 3000);
        }
      });
      alignCampaignDescriptionRows(productGrid);
    }

    function renderCampaignShowcase() {
      window.clearInterval(showcaseBombonPhotoTimer);
      showcaseBombonPhotoTimer = null;
      if (!campaignActive) return;
      const featuredProducts = campaign.featuredProductIds
        .map((id) => products.find((product) => product.id === id))
        .filter(Boolean);
      campaignProductGrid.classList.toggle("campaign-product-grid-three", featuredProducts.length === 3);
      campaignProductGrid.replaceChildren();
      featuredProducts.forEach((product) => {
        const card = document.createElement("article");
        card.className = "product-card campaign-product-card";
        const imageWrap = document.createElement("div");
        imageWrap.className = "campaign-product-image";
        const photo = product.photos?.[0] ?? product.photo;
        let featuredImage = null;
        if (photo) {
          featuredImage = document.createElement("img");
          featuredImage.src = photo;
          featuredImage.alt = product.photoAlt ?? `Foto de ${product.name}`;
          featuredImage.loading = "lazy";
          imageWrap.append(featuredImage);
        } else {
          imageWrap.classList.add("product-image-missing");
          imageWrap.textContent = "Fotografía próximamente";
        }
        const info = document.createElement("div");
        info.className = "product-info";
        const edition = document.createElement("span");
        edition.className = "campaign-edition";
        edition.textContent = campaign.editionLabel;
        const title = document.createElement("h3");
        title.textContent = product.name;
        const description = document.createElement("p");
        description.textContent = product.cardDescription ?? product.description;
        const reservationNote = document.createElement("span");
        reservationNote.className = "campaign-deadline";
        reservationNote.textContent = campaignDeadlineText();
        description.append(" ", reservationNote);
        const variantSelect = product.variants ? document.createElement("select") : null;
        if (variantSelect) {
          variantSelect.className = "field product-variant";
          variantSelect.setAttribute("aria-label", `Elegir variedad o presentación para ${product.name}`);
          product.variants.forEach((variant, index) => {
            const option = document.createElement("option");
            option.value = String(index);
            option.textContent = variant.label;
            variantSelect.append(option);
          });
        }
        const variantSlot = document.createElement("div");
        variantSlot.className = "campaign-variant-slot";
        if (variantSelect) variantSlot.append(variantSelect);
        const getVariant = () => variantSelect ? product.variants[Number(variantSelect.value)] : null;
        const price = document.createElement("span");
        price.className = "product-price";
        const photos = product.photos?.length ? product.photos : product.photo ? [product.photo] : [];
        let featuredPhotoIndex = 0;
        let carouselPosition = null;
        const showFeaturedPhoto = (index) => {
          if (!featuredImage || !photos.length) return;
          featuredPhotoIndex = (index + photos.length) % photos.length;
          transitionProductPhoto(
            featuredImage,
            photos[featuredPhotoIndex],
            product.photoAlts?.[featuredPhotoIndex] ?? product.photoAlt ?? `Foto de ${product.name}`
          );
          if (carouselPosition) carouselPosition.textContent = `${featuredPhotoIndex + 1} / ${photos.length}`;
        };
        if (featuredImage && photos.length > 1) {
          const previousButton = document.createElement("button");
          previousButton.className = "carousel-control carousel-previous";
          previousButton.type = "button";
          previousButton.setAttribute("aria-label", `Foto anterior de ${product.name}`);
          previousButton.textContent = "‹";
          const nextButton = document.createElement("button");
          nextButton.className = "carousel-control carousel-next";
          nextButton.type = "button";
          nextButton.setAttribute("aria-label", `Foto siguiente de ${product.name}`);
          nextButton.textContent = "›";
          carouselPosition = document.createElement("span");
          carouselPosition.className = "carousel-position";
          carouselPosition.setAttribute("aria-live", "polite");
          previousButton.addEventListener("click", () => showFeaturedPhoto(featuredPhotoIndex - 1));
          nextButton.addEventListener("click", () => showFeaturedPhoto(featuredPhotoIndex + 1));
          imageWrap.append(previousButton, nextButton, carouselPosition);
          showFeaturedPhoto(0);
        }
        const renderPrice = () => {
          const variant = getVariant();
          const amount = variant?.price ?? product.price;
          price.textContent = Number.isFinite(amount) ? pesoFormat.format(amount) : "Consultar precio";
          if (Number.isInteger(variant?.photoIndex)) showFeaturedPhoto(variant.photoIndex);
        };
        variantSelect?.addEventListener("change", renderPrice);
        renderPrice();
        const actions = document.createElement("div");
        actions.className = "campaign-product-actions";
        const detailButton = document.createElement("button");
        detailButton.className = "button button-light";
        detailButton.type = "button";
        detailButton.textContent = "Ver detalles";
        detailButton.addEventListener("click", () => {
          const variant = getVariant();
          const photoIndex = featuredPhotoIndex;
          openProduct(product, photoIndex, variant);
        });
        const addButton = document.createElement("button");
        addButton.className = "button product-add";
        addButton.type = "button";
        addButton.textContent = isCampaignReservationOpen() ? "Agregar al pedido" : "Reservas cerradas";
        addButton.disabled = !isCampaignReservationOpen();
        addButton.addEventListener("click", () => {
          const variantIndex = variantSelect ? Number(variantSelect.value) : null;
          addToCart(product, variantIndex);
        });
        actions.append(detailButton, addButton);
        info.append(edition, title, description, price, variantSlot, actions);
        card.append(imageWrap, info);
        campaignProductGrid.append(card);
        if (
          product.id === 34
          && photos.length > 1
          && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          showcaseBombonPhotoTimer = window.setInterval(() => showFeaturedPhoto(featuredPhotoIndex + 1), 3000);
        }
      });
      alignCampaignDescriptionRows(campaignProductGrid);
    }

    function addToCart(product, variantIndex = null) {
      if (product.campaign && !isCampaignReservationOpen()) return;
      const variant = variantIndex === null ? null : product.variants[variantIndex];
      const key = `${product.id}:${variantIndex ?? ""}`;
      const item = cart.get(key);
      if (item) {
        item.quantity += 1;
      } else {
        cart.set(key, {
          product,
          variant,
          quantity: 1,
          price: variant?.price ?? product.price
        });
      }
      renderCart();
    }

    function renderCart() {
      const cartItems = document.querySelector("#cart-items");
      const cartEmpty = document.querySelector("#cart-empty");
      const cartDateField = document.querySelector("#cart-date-field");
      const standardWhatsappButton = document.querySelector("#cart-whatsapp-standard");
      const campaignWhatsappButton = document.querySelector("#cart-whatsapp-campaign");
      const cartTotal = document.querySelector("#cart-total");
      const items = [...cart.entries()];
      const standardItems = items.filter(([, item]) => !item.product.campaign);
      const campaignItems = items.filter(([, item]) => item.product.campaign);
      const quantity = items.reduce((total, [, item]) => total + item.quantity, 0);
      updateOrderDateConstraints();
      const standardDateIsValid = standardItems.length > 0
        && orderDateInput.value
        && orderDateInput.value >= orderDateInput.min;
      const campaignDateIsValid = campaignItems.length > 0
        && isValidCampaignDeliveryDate(campaignOrderDateInput.value);
      document.querySelector("#cart-count").textContent = String(quantity);
      document.querySelector("#cart-count-mobile").textContent = String(quantity);
      const cartLabel = `Abrir carrito, ${quantity} ${quantity === 1 ? "producto" : "productos"}`;
      document.querySelectorAll(".cart-open").forEach((button) => {
        button.setAttribute("aria-label", cartLabel);
      });
      cartEmpty.hidden = items.length > 0;
      cartDateField.hidden = items.length === 0;
      document.querySelector("#standard-order-date-field").hidden = standardItems.length === 0;
      document.querySelector("#campaign-order-date-field").hidden = campaignItems.length === 0;
      standardWhatsappButton.hidden = standardItems.length === 0;
      campaignWhatsappButton.hidden = campaignItems.length === 0;
      cartTotal.hidden = items.length === 0;
      standardWhatsappButton.setAttribute("aria-disabled", String(!standardDateIsValid));
      campaignWhatsappButton.setAttribute("aria-disabled", String(!campaignDateIsValid));
      cartItems.replaceChildren();

      items.forEach(([key, item]) => {
        const row = document.createElement("article");
        row.className = "cart-item";
        const details = document.createElement("div");
        details.className = "cart-item-details";
        const name = document.createElement("strong");
        name.textContent = item.product.name;
        const description = document.createElement("span");
        description.textContent = [
          item.variant?.label,
          Number.isFinite(item.price) ? pesoFormat.format(item.price) : "Precio a consultar"
        ].filter(Boolean).join(" · ");
        details.append(name, description);

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";
        const decrease = document.createElement("button");
        decrease.className = "cart-quantity-button";
        decrease.type = "button";
        decrease.textContent = "−";
        decrease.setAttribute("aria-label", `Quitar una unidad de ${item.product.name}`);
        decrease.addEventListener("click", () => {
          if (item.quantity === 1) cart.delete(key);
          else item.quantity -= 1;
          renderCart();
        });
        const amount = document.createElement("span");
        amount.textContent = String(item.quantity);
        amount.setAttribute("aria-label", `Cantidad: ${item.quantity}`);
        const increase = document.createElement("button");
        increase.className = "cart-quantity-button";
        increase.type = "button";
        increase.textContent = "+";
        increase.setAttribute("aria-label", `Agregar una unidad de ${item.product.name}`);
        increase.addEventListener("click", () => {
          item.quantity += 1;
          renderCart();
        });
        controls.append(decrease, amount, increase);
        row.append(details, controls);
        cartItems.append(row);
      });

      if (items.length) {
        const hasUnpricedItems = items.some(([, item]) => !Number.isFinite(item.price));
        const total = items.reduce((sum, [, item]) => sum + (Number.isFinite(item.price) ? item.price * item.quantity : 0), 0);
        cartTotal.textContent = hasUnpricedItems
          ? "Importe total a confirmar por WhatsApp"
          : `Total: ${pesoFormat.format(total)}`;
        const updateWhatsappLink = (button, orderItems, dateString, dateIsValid) => {
          if (!dateIsValid) {
            button.removeAttribute("href");
            return;
          }
          const formattedDate = formatDateForDisplay(dateString, {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
          });
          const observations = document.querySelector("#order-observations").value.trim();
          const orderLines = orderItems.map(([, item]) => {
            const variant = item.variant ? ` (${item.variant.label})` : "";
            const price = Number.isFinite(item.price)
              ? item.quantity > 1
                ? ` — Importe total: ${pesoFormat.format(item.price * item.quantity)}`
                : ` — ${pesoFormat.format(item.price)}`
              : " — precio a consultar";
            return `• ${item.quantity} x ${item.product.name}${variant}${price}`;
          });
          const orderHasUnpricedItems = orderItems.some(([, item]) => !Number.isFinite(item.price));
          const orderTotal = orderItems.reduce((sum, [, item]) => sum + (Number.isFinite(item.price) ? item.price * item.quantity : 0), 0);
          const orderQuantity = orderItems.reduce((sum, [, item]) => sum + item.quantity, 0);
          const totalLine = orderQuantity > 1
            ? orderHasUnpricedItems
              ? "Importe total: a confirmar por AMUI."
              : `Importe total: ${pesoFormat.format(orderTotal)}.`
            : "";
          const notesLine = observations ? `\nObservaciones / retiro o entrega: ${observations}` : "";
          const totalSummary = totalLine ? `\n\n${totalLine}` : "";
          const message = `Hola AMUI, quería hacer este pedido:\n${orderLines.join("\n")}${totalSummary}\nFecha solicitada: ${formattedDate}.${notesLine}`;
          button.href = `https://wa.me/5493585041181?text=${encodeURIComponent(message)}`;
        };
        updateWhatsappLink(standardWhatsappButton, standardItems, orderDateInput.value, standardDateIsValid);
        updateWhatsappLink(campaignWhatsappButton, campaignItems, campaignOrderDateInput.value, campaignDateIsValid);
      }
    }

    function openProduct(product, photoIndex = 0, variant = null) {
      if (!product) return;
      modalProduct = product;
      modalVariantIndex = variant ? product.variants.indexOf(variant) : null;
      const modalImage = document.querySelector("#modal-image");
      const imageContainer = modalImage.parentElement;
      const photos = product.photos?.length ? product.photos : product.photo ? [product.photo] : [];
      if (photos.length) {
        modalImage.src = photos[photoIndex] ?? photos[0];
        modalImage.alt = product.photoAlts?.[photoIndex] ?? product.photoAlt ?? `Foto de ${product.name}`;
        imageContainer.hidden = false;
        productModal.querySelector(".modal-content").classList.remove("no-image");
      } else {
        modalImage.removeAttribute("src");
        modalImage.alt = "";
        imageContainer.hidden = true;
        productModal.querySelector(".modal-content").classList.add("no-image");
      }
      document.querySelector("#modal-title").textContent = product.name;
      const presentation = variant?.presentation ?? (!variant ? product.presentation : "");
      document.querySelector("#modal-description").textContent = [product.description, presentation].filter(Boolean).join(" ");
      const price = variant?.price ?? product.price;
      document.querySelector("#modal-price").textContent = Number.isFinite(price) ? pesoFormat.format(price) : "Precio a consultar";
      const modalAddButton = document.querySelector("#modal-add");
      modalAddButton.disabled = product.campaign && !isCampaignReservationOpen();
      modalAddButton.textContent = product.campaign && !isCampaignReservationOpen() ? "Reservas cerradas" : "Agregar al carrito";
      const modalTags = document.querySelector("#modal-tags");
      modalTags.replaceChildren();
      const categoryTag = document.createElement("span");
      categoryTag.className = "tag";
      categoryTag.textContent = product.category;
      modalTags.append(categoryTag);
      if (variant) {
        const variantTag = document.createElement("span");
        variantTag.className = "tag";
        variantTag.textContent = variant.label;
        modalTags.append(variantTag);
      }
      if (product.campaign) {
        const editionTag = document.createElement("span");
        editionTag.className = "tag campaign-tag";
        editionTag.textContent = campaign.editionLabel;
        modalTags.append(editionTag);
      }
      productModal.showModal();
    }

    document.querySelector("#modal-add").addEventListener("click", () => {
      if (!modalProduct) return;
      addToCart(modalProduct, modalVariantIndex);
      productModal.close();
    });

    [searchInput, categoryFilter].forEach((control) => {
      control.addEventListener("input", renderProducts);
      control.addEventListener("change", renderProducts);
    });
    document.querySelectorAll(".cart-open").forEach((button) => {
      button.addEventListener("click", () => cartDialog.showModal());
    });
    [orderDateInput, campaignOrderDateInput].forEach((input) => {
      input.addEventListener("input", renderCart);
      input.addEventListener("change", renderCart);
    });
    document.querySelector("#order-observations").addEventListener("input", renderCart);
    const validateOrderLink = (event, isValid, input) => {
      if (!isValid()) {
        event.preventDefault();
        renderCart();
        input.reportValidity();
      }
    };
    document.querySelector("#cart-whatsapp-standard").addEventListener("click", (event) =>
      validateOrderLink(
        event,
        () => orderDateInput.value && orderDateInput.value >= addCalendarDays(formatDateInArgentina(), 4),
        orderDateInput
      )
    );
    document.querySelector("#cart-whatsapp-campaign").addEventListener("click", (event) =>
      validateOrderLink(
        event,
        () => isValidCampaignDeliveryDate(campaignOrderDateInput.value),
        campaignOrderDateInput
      )
    );
    window.addEventListener("resize", () => {
      window.requestAnimationFrame(() => {
        alignCampaignDescriptionRows(productGrid);
        alignCampaignDescriptionRows(campaignProductGrid);
      });
    });
    document.querySelector("#cart-close").addEventListener("click", () => cartDialog.close());
    cartDialog.addEventListener("click", (event) => {
      if (event.target === cartDialog) cartDialog.close();
    });
    document.querySelector(".modal-close").addEventListener("click", () => productModal.close());
    productModal.addEventListener("click", (event) => {
      if (event.target === productModal) productModal.close();
    });
    const storyCarousel = document.querySelector("#story-carousel");
    if (storyCarousel) {
      const storySlides = [...storyCarousel.querySelectorAll(".story-slide")];
      const storyDots = storyCarousel.querySelector(".story-dots");
      let storyIndex = 0;
      let storyTimer;

      const showStory = (index) => {
        storyIndex = (index + storySlides.length) % storySlides.length;
        storySlides.forEach((slide, slideIndex) => {
          slide.classList.toggle("is-active", slideIndex === storyIndex);
        });
        storyDots.querySelectorAll(".story-dot").forEach((dot, dotIndex) => {
          dot.classList.toggle("is-active", dotIndex === storyIndex);
          dot.setAttribute("aria-current", dotIndex === storyIndex ? "true" : "false");
        });
      };

      storySlides.forEach((slide, index) => {
        const dot = document.createElement("button");
        dot.className = "story-dot";
        dot.type = "button";
        dot.setAttribute("aria-label", `Mostrar foto ${index + 1}`);
        dot.addEventListener("click", () => showStory(index));
        storyDots.append(dot);
      });

      const restartStoryTimer = () => {
        window.clearInterval(storyTimer);
        storyTimer = window.setInterval(() => showStory(storyIndex + 1), 5000);
      };
      storyCarousel.querySelector(".story-previous").addEventListener("click", () => {
        showStory(storyIndex - 1);
        restartStoryTimer();
      });
      storyCarousel.querySelector(".story-next").addEventListener("click", () => {
        showStory(storyIndex + 1);
        restartStoryTimer();
      });
      showStory(0);
      restartStoryTimer();
    }
    if (campaignActive) {
      renderCampaignShowcase();
    }
    renderCart();
    renderProducts();
