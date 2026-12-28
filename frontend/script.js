
// ==============================
// NAVBAR
// ==============================

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const navItems = document.querySelectorAll(".nav-links a");

if (menuBtn && navLinks) {

    menuBtn.addEventListener("click", () => {

        menuBtn.classList.toggle("active");
        navLinks.classList.toggle("show");

        const isOpen = menuBtn.classList.contains("active");

        menuBtn.setAttribute("aria-expanded", isOpen);
        menuBtn.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

    });

    function closeMenu() {

        menuBtn.classList.remove("active");
        navLinks.classList.remove("show");

        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open navigation menu");

    }

    navItems.forEach((link) => {

        link.addEventListener("click", () => {

            closeMenu();

            navItems.forEach((item) => {
                item.classList.remove("active");
            });

            link.classList.add("active");

        });

    });

    document.addEventListener("click", (event) => {

        if (
            !menuBtn.contains(event.target) &&
            !navLinks.contains(event.target)
        ) {
            closeMenu();
        }

    });

    document.addEventListener("keydown", (event) => {

        if (event.key === "Escape") {
            closeMenu();
        }

    });

    window.addEventListener("resize", () => {

        if (window.innerWidth > 768) {
            closeMenu();
        }

    });

}


// ==============================
// CONTACT LOCATION
// ==============================

const address = document.querySelector("#location");

if (address) {

    address.addEventListener("click", () => {

        window.location.href =
            "https://share.google/sQ3kUQ0E6C0YnOq0y";

    });

}


// ==============================
// CONTACT PHONE
// ==============================

const mob1 = document.querySelector("#Number");

if (mob1) {

    mob1.addEventListener("click", () => {

        window.location.href = "tel:9140240679";

    });

}


// ==============================
// CONTACT FORM SUBMISSION
// ==============================

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const contactData = {

            name: document.getElementById("contactName").value.trim(),

            phone: document.getElementById("contactPhone").value.trim(),

            email: document.getElementById("contactEmail").value.trim(),

            subject: document.getElementById("contactInterest").value,

            message: document.getElementById("contactMessage").value.trim()

        };

        try {

            const response = await fetch(
                "https://clut-fitness.onrender.com/contact",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(contactData)
                }
            );

            const result = await response.json();

            if (!response.ok) {

                throw new Error(
                    result.message || "Message submission failed"
                );

            }

            alert("Your message has been sent successfully!");

            contactForm.reset();

        } catch (error) {

            console.error("Contact Form Error:", error);

            alert("Unable to send message. Please try again.");

        }

    });

}
