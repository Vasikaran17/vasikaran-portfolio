// =================================
// CONTACT FORM - NODE.JS + MYSQL
// =================================

const contactForm = document.getElementById("contactForm");
const formMessage = document.getElementById("formMessage");

if (contactForm && formMessage) {

    contactForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        if (!name || !email || !message) {
            formMessage.textContent = "Please fill all fields.";
            return;
        }

        formMessage.textContent = "Sending message...";

        try {

            const response = await fetch("/api/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    message: message
                })
            });

            const result = await response.json();

            if (response.ok && result.success) {

                formMessage.textContent =
                    "Thank you, " + name + "! Message sent successfully.";

                contactForm.reset();

            } else {

                formMessage.textContent =
                    result.message || "Unable to send message.";

            }

        } catch (error) {

            console.error("Contact form error:", error);

            formMessage.textContent =
                "Server connection failed. Please try again.";

        }

    });

}


// =================================
// WEBSITE WELCOME
// =================================

console.log("Welcome to Vasikaran Portfolio!");


// =================================
// NAVIGATION
// =================================

const navLinks = document.querySelectorAll(".nav-links a");

navLinks.forEach(function(link) {

    link.addEventListener("click", function() {

        console.log("Navigation clicked: " + link.textContent);

    });

}); 