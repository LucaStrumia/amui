const products = window.AMUI_PRODUCTS;
    if (!Array.isArray(products)) throw new Error("No se pudo cargar el catálogo de productos AMUI.");
    const productGrid = document.querySelector("#product-grid");
    const emptyState = document.querySelector("#catalog-empty");
    const productModal = document.querySelector("#product-modal");
    const searchInput = document.querySelector("#search");
    const categoryFilter = document.querySelector("#category");
    const pesoFormat = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
    const catalogCount = document.querySelector("#catalog-count");
    const categoryOrder = [...categoryFilter.options].slice(1).map((option) => option.value);
    const cartDialog = document.querySelector("#cart-dialog");
    const orderDateInput = document.querySelector("#order-date");
    const cart = new Map();
    let modalProduct = null;
    let modalVariantIndex = null;

    function formatLocalDate(date) {
      return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
      ].join("-");
    }

    const minimumOrderDate = new Date();
    minimumOrderDate.setDate(minimumOrderDate.getDate() + 4);
    orderDateInput.min = formatLocalDate(minimumOrderDate);
    document.querySelector("#order-date-hint").textContent =
      `Elegí una fecha a partir del ${new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long" }).format(minimumOrderDate)} (con 4 días de anticipación).`;

    function renderProducts() {
      const searchTerm = searchInput.value.trim().toLocaleLowerCase("es-AR");
      const category = categoryFilter.value;
      const matchingProducts = products.filter((product) => {
        const searchableText = `${product.name} ${product.description}`.toLocaleLowerCase("es-AR");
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
        const photos = product.photos ?? [product.photo];
        let currentPhotoIndex = 0;
        const carousel = document.createElement("div");
        carousel.className = "product-carousel";
        const detailButton = document.createElement("button");
        detailButton.className = "product-image";
        detailButton.type = "button";
        detailButton.setAttribute("aria-label", `Ver detalle de ${product.name}`);
        const image = document.createElement("img");
        image.src = photos[currentPhotoIndex];
        image.alt = `Foto de ${product.name}`;
        image.loading = "lazy";
        detailButton.append(image);
        detailButton.addEventListener("click", () => openProduct(product, currentPhotoIndex, getVariant()));
        carousel.append(detailButton);

        if (photos.length > 1) {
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
          const position = document.createElement("span");
          position.className = "carousel-position";
          position.setAttribute("aria-live", "polite");

          const showPhoto = (index) => {
            currentPhotoIndex = (index + photos.length) % photos.length;
            image.src = photos[currentPhotoIndex];
            position.textContent = `${currentPhotoIndex + 1} / ${photos.length}`;
          };
          previousButton.addEventListener("click", () => showPhoto(currentPhotoIndex - 1));
          nextButton.addEventListener("click", () => showPhoto(currentPhotoIndex + 1));
          showPhoto(currentPhotoIndex);
          carousel.append(previousButton, nextButton, position);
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
        const renderDescription = () => {
          const variant = getVariant();
          description.textContent = `${product.description} ${variant ? variant.presentation : product.presentation ?? ""}`.trim();
          price.textContent = Number.isFinite(variant?.price ?? product.price)
            ? pesoFormat.format(variant?.price ?? product.price)
            : "Consultar precio";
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
        addButton.textContent = "Agregar al carrito";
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
      });
    }

    function addToCart(product, variantIndex = null) {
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
      const whatsappButton = document.querySelector("#cart-whatsapp");
      const items = [...cart.entries()];
      const quantity = items.reduce((total, [, item]) => total + item.quantity, 0);
      const selectedDate = orderDateInput.value;
      const dateIsValid = selectedDate && selectedDate >= orderDateInput.min;
      document.querySelector("#cart-count").textContent = String(quantity);
      document.querySelector("#cart-count-mobile").textContent = String(quantity);
      const cartLabel = `Abrir carrito, ${quantity} ${quantity === 1 ? "producto" : "productos"}`;
      document.querySelectorAll(".cart-open").forEach((button) => {
        button.setAttribute("aria-label", cartLabel);
      });
      cartEmpty.hidden = items.length > 0;
      cartDateField.hidden = items.length === 0;
      whatsappButton.hidden = items.length === 0;
      whatsappButton.setAttribute("aria-disabled", String(!dateIsValid));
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
        const lines = items.map(([, item]) => {
          const variant = item.variant ? ` (${item.variant.label})` : "";
          const price = Number.isFinite(item.price) ? ` — ${pesoFormat.format(item.price)} c/u` : " — precio a consultar";
          return `• ${item.quantity} x ${item.product.name}${variant}${price}`;
        });
        if (dateIsValid) {
          const date = new Date(`${selectedDate}T12:00:00`);
          const formattedDate = new Intl.DateTimeFormat("es-AR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
          }).format(date);
          const message = `Hola AMUI, quería hacer este pedido:\n${lines.join("\n")}\n\nFecha solicitada: ${formattedDate}.`;
          whatsappButton.href = `https://wa.me/5493585041181?text=${encodeURIComponent(message)}`;
        } else {
          whatsappButton.removeAttribute("href");
        }
      } else {
        whatsappButton.removeAttribute("href");
      }
    }

    function openProduct(product, photoIndex = 0, variant = null) {
      if (!product) return;
      modalProduct = product;
      modalVariantIndex = variant ? product.variants.indexOf(variant) : null;
      const modalImage = document.querySelector("#modal-image");
      const imageContainer = modalImage.parentElement;
      const photos = product.photos ?? [product.photo];
      modalImage.src = photos[photoIndex] ?? photos[0];
      modalImage.alt = `Foto de ${product.name}`;
      imageContainer.hidden = false;
      productModal.querySelector(".modal-content").classList.remove("no-image");
      document.querySelector("#modal-title").textContent = product.name;
      document.querySelector("#modal-description").textContent = `${product.description} ${variant ? variant.presentation : product.presentation ?? ""}`.trim();
      const price = variant?.price ?? product.price;
      document.querySelector("#modal-price").textContent = Number.isFinite(price) ? pesoFormat.format(price) : "Precio a consultar";
      const modalTags = document.querySelector("#modal-tags");
      modalTags.replaceChildren();
      const categoryTag = document.createElement("span");
      categoryTag.className = "tag";
      categoryTag.textContent = product.category;
      modalTags.append(categoryTag);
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
    orderDateInput.addEventListener("input", renderCart);
    document.querySelector("#cart-whatsapp").addEventListener("click", (event) => {
      if (!orderDateInput.value || orderDateInput.value < orderDateInput.min) {
        event.preventDefault();
        orderDateInput.reportValidity();
      }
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
    renderCart();
    renderProducts();
