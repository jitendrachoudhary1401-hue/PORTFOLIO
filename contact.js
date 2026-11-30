const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submitButton = contactForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    if (formStatus) {
      formStatus.textContent = "";
      formStatus.className = "text-xs font-mono";
    }

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: new FormData(contactForm),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        if (formStatus) {
          formStatus.textContent =
            "✓ Message sent successfully! I'll get back to you.";
          formStatus.className =
            "text-xs font-mono text-emerald-600 dark:text-emerald-400";
        }
        contactForm.reset();
      } else {
        throw new Error(result.message || "Submission failed");
      }
    } catch (error) {
      if (formStatus) {
        formStatus.textContent = "Something went wrong. Please try again.";
        formStatus.className = "text-xs font-mono text-rose-500";
      }
      console.error(error);
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send Inquiry ↗";
    }
  });
}
