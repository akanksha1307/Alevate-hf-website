// Alevate HF website interactions
// IMPORTANT: Replace the placeholder email below with the approved official contact email.
const OFFICIAL_CONTACT_EMAIL = "ADD_OFFICIAL_EMAIL_HERE";

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll(".dropdown-trigger").forEach((button) => {
  button.addEventListener("click", () => {
    const parent = button.closest(".nav-dropdown");
    const isOpen = parent.classList.toggle("open");
    button.setAttribute("aria-expanded", String(isOpen));
  });
});

const navLinks = [...document.querySelectorAll(".nav-link[href^='#']")];
const sections = [...document.querySelectorAll(".section-anchor")];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((section) => observer.observe(section));
}

const videoSearch = document.getElementById("videoSearch");
const videoCategory = document.getElementById("videoCategory");
const videoCards = [...document.querySelectorAll(".video-card")];
const noVideoResults = document.getElementById("noVideoResults");

function filterVideos() {
  const query = (videoSearch?.value || "").trim().toLowerCase();
  const category = videoCategory?.value || "all";
  let visibleCount = 0;
  videoCards.forEach((card) => {
    const matchesText = card.textContent.toLowerCase().includes(query);
    const matchesCategory = category === "all" || card.dataset.category === category;
    const show = matchesText && matchesCategory;
    card.hidden = !show;
    if (show) visibleCount += 1;
  });
  if (noVideoResults) noVideoResults.hidden = visibleCount !== 0;
}
videoSearch?.addEventListener("input", filterVideos);
videoCategory?.addEventListener("change", filterVideos);

const contactForm = document.getElementById("contactForm");
const contactStatus = document.getElementById("contactStatus");
const contactSubmit = document.getElementById("contactSubmit");

contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const payload = {
    name: String(formData.get("name") || "").trim(),
    email: String(formData.get("email") || "").trim(),
    subject: String(formData.get("subject") || "").trim(),
    message: String(formData.get("message") || "").trim(),
    website: String(formData.get("website") || "").trim()
  };

  if (contactStatus) {
    contactStatus.textContent = "Sending your enquiry…";
    contactStatus.className = "form-status";
  }
  if (contactSubmit) {
    contactSubmit.disabled = true;
    contactSubmit.innerHTML = "Sending…";
  }

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || "Your enquiry could not be sent. Please try again.");

    contactForm.reset();
    if (contactStatus) {
      contactStatus.textContent = "Thank you. Your enquiry has been sent successfully.";
      contactStatus.className = "form-status success";
    }
  } catch (error) {
    if (contactStatus) {
      contactStatus.textContent = error.message || "Something went wrong. Please email alevatehf@gmail.com directly.";
      contactStatus.className = "form-status error";
    }
  } finally {
    if (contactSubmit) {
      contactSubmit.disabled = false;
      contactSubmit.innerHTML = 'Send enquiry <span>→</span>';
    }
  }
});

document.querySelectorAll("[data-placeholder]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showToast(`${link.dataset.placeholder} will be added when approved content is available.`);
  });
});

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 3600);
}

document.getElementById("currentYear").textContent = new Date().getFullYear();
const backToTop = document.getElementById("backToTop");
window.addEventListener("scroll", () => {
  backToTop?.classList.toggle("visible", window.scrollY > 500);
});
backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));


// =================================
// Alevate HF Chatbot Functionality
// =================================

const chatbotToggle = document.getElementById("chatbot-toggle");
const chatbotClose = document.getElementById("chatbot-close");
const chatbotWindow = document.getElementById("chatbot-window");
const chatbotForm = document.getElementById("chatbot-form");
const chatbotInput = document.getElementById("chatbot-input");
const chatbotMessages = document.getElementById("chatbot-messages");
const chatbotSend = document.getElementById("chatbot-send");

// Open chatbot
chatbotToggle?.addEventListener("click", () => {
  chatbotWindow.hidden = false;
  chatbotInput.focus();
});

// Close chatbot
chatbotClose?.addEventListener("click", () => {
  chatbotWindow.hidden = true;
});

// Display a message safely
function addChatMessage(message, sender) {
  const messageElement = document.createElement("div");

  messageElement.classList.add(
    "chatbot-message",
    sender === "user" ? "user-message" : "bot-message"
  );

  messageElement.textContent = message;
  chatbotMessages.appendChild(messageElement);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

  return messageElement;
}
// Handle clickable suggested questions
document.querySelectorAll(".chatbot-suggestion").forEach((button) => {
  button.addEventListener("click", () => {
    chatbotInput.value = button.textContent.trim();
    chatbotForm.requestSubmit();
  });
});
// Send message to backend
chatbotForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = chatbotInput.value.trim();

  if (!message) return;

  addChatMessage(message, "user");

  chatbotInput.value = "";
  chatbotInput.disabled = true;
  chatbotSend.disabled = true;

  const loadingMessage = addChatMessage("Typing...", "bot");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to get a response.");
    }

    loadingMessage.textContent = data.reply;
  } catch (error) {
    console.error("Chatbot error:", error);
    loadingMessage.textContent =
      "Sorry, I couldn't connect right now. Please try again.";
  } finally {
    chatbotInput.disabled = false;
    chatbotSend.disabled = false;
    chatbotInput.focus();
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }
});
