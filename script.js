const PRODUCT = {
  title: "Air Jordan 1 Mid Utility",
  sku: "IX6982-001",
  price: 149.99,
  colorway: "Noir / Spruce Fog / Reflect Silver / Newsprint",
  images: [
    {
      src: "https://placehold.co/900x1100/141414/f5f5f5?text=Profil+Exterieur",
      alt: "Profil extérieur Air Jordan 1 Mid Utility"
    },
    {
      src: "https://placehold.co/900x1100/1f1f1f/e5e5e5?text=Vue+de+Dessus",
      alt: "Vue de dessus avec lacets réfléchissants"
    },
    {
      src: "https://placehold.co/900x1100/181818/d4d4d4?text=Talon+%26+Semelle",
      alt: "Détail talon et semelle extérieure"
    },
    {
      src: "https://placehold.co/900x1100/262626/f5f5f5?text=Gros+Plan+Cuir",
      alt: "Gros plan empeigne cuir et textile"
    }
  ]
};

// Paste your Google Apps Script Web App URL or webhook URL here when ready
const ORDER_ENDPOINT_URL = "";

let activeImageIndex = 0;

const mainImg = document.getElementById("mainProductImage");
const thumbStrip = document.getElementById("thumbnailStrip");
const orderForm = document.getElementById("dz-order-form");
const formStatus = document.getElementById("formStatus");
const submitOrderBtn = document.getElementById("submitOrderBtn");

function setStatus(message, isError = false) {
  formStatus.textContent = message;
  formStatus.classList.toggle("error", isError);
}

function renderGallery() {
  if (!mainImg || !thumbStrip) return;
  const current = PRODUCT.images[activeImageIndex];
  mainImg.src = current.src;
  mainImg.alt = current.alt;

  thumbStrip.innerHTML = "";
  PRODUCT.images.forEach((img, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `thumb-btn ${idx === activeImageIndex ? "active" : ""}`;
    btn.setAttribute("aria-label", img.alt);
    btn.innerHTML = `<img src="${img.src}" alt="${img.alt}" />`;
    btn.addEventListener("click", () => {
      activeImageIndex = idx;
      renderGallery();
    });
    thumbStrip.appendChild(btn);
  });
}

document.getElementById("prevImgBtn")?.addEventListener("click", () => {
  activeImageIndex = (activeImageIndex - 1 + PRODUCT.images.length) % PRODUCT.images.length;
  renderGallery();
});

document.getElementById("nextImgBtn")?.addEventListener("click", () => {
  activeImageIndex = (activeImageIndex + 1) % PRODUCT.images.length;
  renderGallery();
});

document.getElementById("scrollToFormBtn")?.addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("dz-order-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("sizeGuideToggle")?.addEventListener("click", () => {
  setStatus("Conseil : prenez votre pointure EU habituelle (EU 40 à EU 46).", false);
});

const favBtn = document.getElementById("favBtn");
favBtn?.addEventListener("click", () => {
  const isFav = favBtn.getAttribute("aria-pressed") === "true";
  favBtn.setAttribute("aria-pressed", String(!isFav));
  favBtn.textContent = !isFav ? "Enregistré dans les favoris ♥" : "Favoris ♡";
});

document.querySelectorAll(".accordion-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const expanded = trigger.getAttribute("aria-expanded") === "true";
    const panel = trigger.nextElementSibling;
    trigger.setAttribute("aria-expanded", String(!expanded));
    trigger.lastElementChild.textContent = !expanded ? "−" : "+";
    panel?.classList.toggle("open", !expanded);
  });
});

orderForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const size = orderForm.size.value;
  const fullName = orderForm.fullName.value.trim();
  const phoneClean = orderForm.phone.value.replace(/\s+/g, "");
  const wilaya = orderForm.wilaya.value;
  const commune = orderForm.commune.value.trim();
  const deliveryType = orderForm.deliveryType.value;

  if (!size) {
    setStatus("Veuillez choisir une pointure.", true);
    return;
  }
  if (!fullName) {
    setStatus("Veuillez entrer votre nom et prénom.", true);
    return;
  }
  if (!/^(05|06|07)[0-9]{8}$/.test(phoneClean)) {
    setStatus("Numéro invalide : utilisez 10 chiffres commençant par 05, 06 ou 07.", true);
    return;
  }
  if (!wilaya) {
    setStatus("Veuillez choisir votre wilaya.", true);
    return;
  }
  if (!commune) {
    setStatus("Veuillez entrer votre commune.", true);
    return;
  }

  const payload = {
    product: PRODUCT.title,
    sku: PRODUCT.sku,
    colorway: PRODUCT.colorway,
    price: PRODUCT.price,
    size,
    fullName,
    phone: phoneClean,
    internationalPhone: "+213" + phoneClean.slice(1),
    wilaya,
    commune,
    deliveryType,
    createdAt: new Date().toISOString()
  };

  submitOrderBtn.disabled = true;
  setStatus("Envoi de votre commande en cours...", false);

  try {
    if (ORDER_ENDPOINT_URL) {
      await fetch(ORDER_ENDPOINT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } else {
      console.log("Commande prête :", payload);
    }

    setStatus(
      `Commande enregistrée pour ${fullName} (${phoneClean} · ${wilaya}). Nous vous appellerons bientôt.`,
      false
    );
    orderForm.reset();
  } catch (err) {
    setStatus("Erreur lors de l'envoi. Veuillez réessayer.", true);
  } finally {
    submitOrderBtn.disabled = false;
  }
});

renderGallery();