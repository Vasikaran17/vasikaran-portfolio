const API_URL = "http://localhost:5001";

const loginForm = document.getElementById("loginForm");
const loginBox = document.getElementById("loginBox");
const dashboard = document.getElementById("dashboard");

const statusMessage = document.getElementById("status");
const messagesTable = document.getElementById("messagesTable");
const totalMessages = document.getElementById("totalMessages");
const dashboardStatus = document.getElementById("dashboardStatus");

let adminToken = sessionStorage.getItem("adminToken");


// SAFE HTML DISPLAY

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// SHOW DASHBOARD

function showDashboard() {

    loginBox.style.display = "none";
    dashboard.style.display = "block";

    loadMessages();
}


// ADMIN LOGIN

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    statusMessage.textContent = "Checking login...";

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {

        const response = await fetch(`${API_URL}/admin/login`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                username,
                password
            })

        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            statusMessage.textContent =
                result.message || "Login failed.";
            return;
        }

        adminToken = result.token;

        sessionStorage.setItem("adminToken", adminToken);

        loginForm.reset();

        showDashboard();

    } catch (error) {

        console.error(error);

        statusMessage.textContent =
            "Unable to connect to backend.";

    }

});


// LOAD CONTACT MESSAGES

async function loadMessages() {

    dashboardStatus.textContent = "Loading messages...";

    try {

        const response = await fetch(
            `${API_URL}/admin/messages`,
            {
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const result = await response.json();

        if (!response.ok) {

            logout();

            statusMessage.textContent =
                result.message || "Please login again.";

            return;
        }

        const messages = result.messages;

        totalMessages.textContent = messages.length;

        messagesTable.innerHTML = "";

        if (messages.length === 0) {

            messagesTable.innerHTML =
                "<tr><td colspan='5'>No messages found.</td></tr>";

        } else {

            messages.forEach(function(item) {

                const row = document.createElement("tr");

                row.innerHTML = `
                    <td>${escapeHTML(item.id)}</td>
                    <td>${escapeHTML(item.name)}</td>
                    <td>${escapeHTML(item.email)}</td>
                    <td>${escapeHTML(item.message)}</td>
                    <td>${escapeHTML(
                        new Date(item.created_at).toLocaleString()
                    )}</td>
                `;

                messagesTable.appendChild(row);

            });

        }

        dashboardStatus.textContent = "";

    } catch (error) {

        console.error(error);

        dashboardStatus.textContent =
            "Unable to load messages.";

    }

}


// LOGOUT

function logout() {

    sessionStorage.removeItem("adminToken");

    adminToken = null;

    dashboard.style.display = "none";
    loginBox.style.display = "block";

    messagesTable.innerHTML = "";
    totalMessages.textContent = "0";

}

document.getElementById("logoutBtn").addEventListener(
    "click",
    logout
);


// CHECK EXISTING SESSION

if (adminToken) {
    showDashboard();
} 