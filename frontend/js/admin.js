
const API_URL = "https://clut-fitness.onrender.com/api";

// ==============================
// ADMIN LOGIN
// ==============================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const loginMessage = document.getElementById("loginMessage");
        const loginButton = document.getElementById("loginButton");

        try {
            loginButton.disabled = true;
            loginButton.textContent = "LOGGING IN...";
            loginMessage.textContent = "";

            const response = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            localStorage.setItem("adminToken", data.token);
            localStorage.setItem("adminData", JSON.stringify(data.admin));

            window.location.href = "dashboard.html";

        } catch (error) {
            loginMessage.textContent = error.message;
        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "LOGIN NOW";
        }
    });
}


// ==============================
// ADMIN LOGOUT
// ==============================

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        window.location.href = "login.html";
    });
}


// ==============================
// DASHBOARD DATA
// ==============================

const totalMembersElement = document.getElementById("totalMembers");

if (totalMembersElement) {
    const token = localStorage.getItem("adminToken");

    if (!token) {
        window.location.href = "login.html";
    } else {
        fetch(`${API_URL}/dashboard/stats`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to load dashboard");
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    document.getElementById("totalMembers").textContent =
                        data.stats.totalMembers;

                    document.getElementById("activeMembers").textContent =
                        data.stats.activeMembers;

                    document.getElementById("totalPayments").textContent =
                        "₹" + Number(data.stats.totalPayments).toFixed(2);
                }
            })
            .catch(error => console.error("Dashboard Error:", error));
    }
}


// ==============================
// MEMBER FORM ELEMENTS
// ==============================

const addMemberBtn = document.getElementById("addMemberBtn");
const memberFormContainer = document.getElementById("memberFormContainer");
const cancelMemberBtn = document.getElementById("cancelMemberBtn");
const memberForm = document.getElementById("memberForm");


// ==============================
// RESET MEMBER FORM
// ==============================

function resetMemberForm() {
    if (!memberForm) return;

    memberForm.reset();

    document.getElementById("memberId").value = "";
    document.getElementById("formTitle").textContent = "ADD NEW MEMBER";
    document.getElementById("saveMemberBtn").textContent = "SAVE MEMBER";
}


// ==============================
// OPEN ADD MEMBER FORM
// ==============================

if (addMemberBtn && memberFormContainer) {
    addMemberBtn.addEventListener("click", () => {
        resetMemberForm();

        memberFormContainer.style.display = "block";
        addMemberBtn.style.display = "none";
    });
}


// ==============================
// CANCEL MEMBER FORM
// ==============================

if (cancelMemberBtn && memberFormContainer) {
    cancelMemberBtn.addEventListener("click", () => {
        resetMemberForm();

        memberFormContainer.style.display = "none";
        addMemberBtn.style.display = "inline-block";
    });
}


// ==============================
// LOAD MEMBERSHIP PLANS
// ==============================

async function loadMembershipPlans() {
    const membershipSelect = document.getElementById("membershipId");

    if (!membershipSelect) return;

    const token = localStorage.getItem("adminToken");

    try {
        const response = await fetch(`${API_URL}/memberships`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load plans");
        }

        membershipSelect.innerHTML =
            '<option value="">Select Membership Plan</option>';

        data.memberships
            .filter(plan => plan.status === "Active")
            .forEach(plan => {
                const option = document.createElement("option");

                option.value = plan.id;
                option.textContent = `${plan.plan_name} - ₹${plan.price}`;

                membershipSelect.appendChild(option);
            });

    } catch (error) {
        console.error("Membership Plans Error:", error);
    }
}


// ==============================
// GET ALL MEMBERS
// ==============================

async function loadMembers() {
    const tableBody = document.getElementById("membersTableBody");

    if (!tableBody) return;

    const token = localStorage.getItem("adminToken");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Loading Members...</td>
            </tr>
        `;

        const response = await fetch(`${API_URL}/members`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to fetch members");
        }

        tableBody.innerHTML = "";

        if (!data.members || data.members.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">No Members Found</td>
                </tr>
            `;
            return;
        }

        data.members.forEach(member => {
            const row = document.createElement("tr");

            const values = [
                member.id,
                member.name,
                member.email || "-",
                member.phone,
                member.gender || "-",
                member.joining_date
                    ? String(member.joining_date).slice(0, 10)
                    : "-"
            ];

            values.forEach(value => {
                const td = document.createElement("td");
                td.textContent = value;
                row.appendChild(td);
            });

            // STATUS
            const statusTd = document.createElement("td");
            const statusSpan = document.createElement("span");

            statusSpan.textContent = member.status;

            statusSpan.className =
                member.status === "Active"
                    ? "status-active"
                    : "status-inactive";

            statusTd.appendChild(statusSpan);
            row.appendChild(statusTd);

            // ACTION BUTTONS
            const actionTd = document.createElement("td");

            actionTd.innerHTML = `
                <button class="edit-btn" data-id="${Number(member.id)}">
                    EDIT
                </button>

                <button class="delete-btn" data-id="${Number(member.id)}">
                    DELETE
                </button>
            `;

            row.appendChild(actionTd);
            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Load Members Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Failed to load members. Please refresh.</td>
            </tr>
        `;
    }
}


// ==============================
// EDIT MEMBER - GET DATA
// ==============================

document.addEventListener("click", async (e) => {
    const editButton = e.target.closest(".edit-btn");

    if (!editButton) return;

    const memberId = editButton.dataset.id;
    const token = localStorage.getItem("adminToken");

    try {
        const response = await fetch(`${API_URL}/members/${memberId}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to fetch member");
        }

        const member = data.member;

        if (!member) {
            throw new Error("Member data not found");
        }

        document.getElementById("memberId").value = member.id;
        document.getElementById("memberName").value = member.name;
        document.getElementById("memberEmail").value = member.email || "";
        document.getElementById("memberPhone").value = member.phone;
        document.getElementById("memberGender").value = member.gender || "";

        document.getElementById("joiningDate").value =
            String(member.joining_date).slice(0, 10);

        document.getElementById("membershipId").value =
            member.membership_id || "";

        // CUSTOM MEMBER PRICE
        document.getElementById("planPrice").value =
            member.plan_price ?? "";

        document.getElementById("memberStatus").value =
            member.status || "Active";

        document.getElementById("memberAddress").value =
            member.address || "";

        document.getElementById("formTitle").textContent = "EDIT MEMBER";

        document.getElementById("saveMemberBtn").textContent =
            "UPDATE MEMBER";

        memberFormContainer.style.display = "block";
        addMemberBtn.style.display = "none";

        memberFormContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        alert(error.message);
        console.error("Edit Member Error:", error);
    }
});


// ==============================
// DELETE MEMBER
// ==============================

document.addEventListener("click", async (e) => {
    const deleteButton = e.target.closest(".delete-btn");

    if (!deleteButton) return;

    const memberId = deleteButton.dataset.id;
    const token = localStorage.getItem("adminToken");

    const confirmDelete = confirm(
        "Are you sure you want to delete this member?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/members/${memberId}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to delete member");
        }

        alert("Member deleted successfully!");

        await loadMembers();

    } catch (error) {
        alert(error.message);
        console.error("Delete Member Error:", error);
    }
});


// ==============================
// ADD / UPDATE MEMBER
// ==============================

if (memberForm) {
    memberForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("adminToken");
        const memberId = document.getElementById("memberId").value;
        const saveButton = document.getElementById("saveMemberBtn");

        const memberData = {
            name: document.getElementById("memberName").value.trim(),
            email: document.getElementById("memberEmail").value.trim(),
            phone: document.getElementById("memberPhone").value.trim(),
            gender: document.getElementById("memberGender").value,
            joining_date: document.getElementById("joiningDate").value,
            membership_id: document.getElementById("membershipId").value || null,

            // ADMIN ENTERED CUSTOM PRICE
            plan_price: document.getElementById("planPrice").value.trim(),

            status: document.getElementById("memberStatus").value,
            address: document.getElementById("memberAddress").value.trim()
        };

        try {
            if (!token) {
                window.location.href = "login.html";
                return;
            }

            // REQUIRED FIELD VALIDATION
            if (
                !memberData.name ||
                !memberData.phone ||
                !memberData.joining_date ||
                memberData.plan_price === ""
            ) {
                throw new Error(
                    "Name, phone, joining date and plan price are required"
                );
            }

            // PHONE VALIDATION
            if (!/^[0-9]{10}$/.test(memberData.phone)) {
                throw new Error("Phone number must be exactly 10 digits");
            }

            // PRICE VALIDATION
            if (
                !Number.isFinite(Number(memberData.plan_price)) ||
                Number(memberData.plan_price) < 0
            ) {
                throw new Error("Please enter a valid membership price");
            }

            saveButton.disabled = true;

            saveButton.textContent = memberId
                ? "UPDATING..."
                : "SAVING...";

            const response = await fetch(
                memberId
                    ? `${API_URL}/members/${memberId}`
                    : `${API_URL}/members`,
                {
                    method: memberId ? "PUT" : "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify(memberData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Member operation failed");
            }

            alert(
                memberId
                    ? "Member updated successfully!"
                    : "Member added successfully!"
            );

            resetMemberForm();

            await loadMembers();

            memberFormContainer.style.display = "none";
            addMemberBtn.style.display = "inline-block";

        } catch (error) {
            alert(error.message);
            console.error("Member Save Error:", error);

        } finally {
            saveButton.disabled = false;

            saveButton.textContent =
                document.getElementById("memberId").value
                    ? "UPDATE MEMBER"
                    : "SAVE MEMBER";
        }
    });
}


// ==============================
// LOAD MEMBERS WHEN PAGE OPENS
// ==============================

if (document.getElementById("membersTableBody")) {
    loadMembershipPlans();
    loadMembers();
}


// ==============================
// PAYMENT FORM - LOAD MEMBERS
// ==============================

const paymentMember = document.getElementById("paymentMember");
const paymentMembership = document.getElementById("paymentMembership");
const paymentAmount = document.getElementById("paymentAmount");


async function loadPaymentOptions() {
    if (!paymentMember || !paymentMembership) return;

    const token = localStorage.getItem("adminToken");

    try {
        const [memberResponse, membershipResponse] = await Promise.all([
            fetch(`${API_URL}/members`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }),
            fetch(`${API_URL}/memberships`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
        ]);

        const memberData = await memberResponse.json();
        const membershipData = await membershipResponse.json();

        console.log("Members API:", memberResponse.status, memberData);
        console.log("Memberships API:", membershipResponse.status, membershipData);

        if (!memberResponse.ok) {
            throw new Error("Members API Error: " + (memberData.message || memberResponse.status));
        }

        if (!membershipResponse.ok) {
            throw new Error("Memberships API Error: " + (membershipData.message || membershipResponse.status));
        }

        paymentMember.innerHTML =
            '<option value="">Select Member</option>';

        paymentMembership.innerHTML =
            '<option value="">Select Membership</option>';

        memberData.members.forEach(member => {
            const option = document.createElement("option");
            option.value = member.id;
            option.textContent = member.name;
            option.dataset.price = member.plan_price;
            option.dataset.membership = member.membership_id || "";

            paymentMember.appendChild(option);
        });

        membershipData.memberships
            .filter(plan => plan.status === "Active")
            .forEach(plan => {
                const option = document.createElement("option");
                option.value = plan.id;
                option.textContent = plan.plan_name;

                paymentMembership.appendChild(option);
            });

    } catch (error) {
        console.error("Payment Options Error:", error);
        alert(error.message);
    }
}





// ==============================
// AUTO FILL MEMBER PRICE
// ==============================

if (paymentMember) {
    paymentMember.addEventListener("change", () => {
        const selectedOption =
            paymentMember.options[paymentMember.selectedIndex];

        if (!selectedOption.value) {
            paymentAmount.value = "";
            paymentMembership.value = "";
            return;
        }

        paymentAmount.value = selectedOption.dataset.price || "";

        paymentMembership.value =
            selectedOption.dataset.membership || "";
    });
}


// ==============================
// LOAD ALL PAYMENTS
// ==============================

async function loadPayments() {
    const tableBody = document.getElementById("paymentsTableBody");

    if (!tableBody) return;

    const token = localStorage.getItem("adminToken");

    try {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Loading Payments...</td>
            </tr>
        `;

        const response = await fetch(`${API_URL}/payments`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load payments");
        }

        tableBody.innerHTML = "";

        if (!data.payments || data.payments.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">No Payments Found</td>
                </tr>
            `;
            return;
        }

        data.payments.forEach(payment => {
            const row = document.createElement("tr");

            const values = [
                payment.id,
                payment.member_name,
                payment.plan_name,
                "₹" + Number(payment.amount).toFixed(2),
                payment.payment_date
                    ? String(payment.payment_date).slice(0, 10)
                    : "-",
                payment.payment_method,
                payment.payment_status
            ];

            values.forEach(value => {
                const td = document.createElement("td");
                td.textContent = value ?? "-";
                row.appendChild(td);
            });

            const actionTd = document.createElement("td");

            actionTd.innerHTML = `
                <button class="edit-payment-btn" data-id="${payment.id}">
                    EDIT
                </button>
            
                <button class="delete-payment-btn" data-id="${payment.id}">
                    DELETE
                </button>
            `;
            
            row.appendChild(actionTd);
            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Load Payments Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="8">Failed to load payments</td>
            </tr>
        `;
    }
}

// ==============================
// LOAD CONTACT MESSAGES
// ==============================

async function loadMessages() {
    const tableBody = document.getElementById("messagesTableBody");

    if (!tableBody) return;

    const token = localStorage.getItem("adminToken");

    try {
        tableBody.innerHTML = `
            <tr><td colspan="7">Loading Messages...</td></tr>
        `;

        const response = await fetch(`${API_URL}/contact`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load messages");
        }

        tableBody.innerHTML = "";

        if (!data.messages || data.messages.length === 0) {
            tableBody.innerHTML = `
                <tr><td colspan="7">No Messages Found</td></tr>
            `;
            return;
        }

        data.messages.forEach(message => {
            const row = document.createElement("tr");

            const values = [
                message.id,
                message.name,
                message.email,
                message.phone || "-",
                message.subject || "-",
                message.message,
                message.status
            ];

            values.forEach(value => {
                const td = document.createElement("td");
                td.textContent = value ?? "-";
                row.appendChild(td);
            });

            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Load Messages Error:", error);

        tableBody.innerHTML = `
            <tr><td colspan="7">Failed to load messages</td></tr>
        `;
    }
}

if (document.getElementById("messagesTableBody")) {
    loadMessages();
}

document.addEventListener("click", async (e) => {
    const editButton = e.target.closest(".edit-payment-btn");

    if (!editButton) return;

    const paymentId = editButton.dataset.id;
    const token = localStorage.getItem("adminToken");

    try {
        const response = await fetch(`${API_URL}/payments/${paymentId}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to fetch payment");
        }

        const payment = data.payment;

        if (!payment) {
            throw new Error("Payment data not found");
        }

        document.getElementById("paymentId").value = payment.id;
        paymentMember.value = payment.member_id;
        paymentMembership.value = payment.membership_id;
        paymentAmount.value = payment.amount;

        document.getElementById("paymentDate").value =
            String(payment.payment_date).slice(0, 10);

        document.getElementById("paymentMethod").value =
            payment.payment_method;

        document.getElementById("paymentStatus").value =
            payment.payment_status;

        document.getElementById("transactionId").value =
            payment.transaction_id || "";

        document.getElementById("paymentFormTitle").textContent =
            "EDIT PAYMENT";

        document.getElementById("savePaymentBtn").textContent =
            "UPDATE PAYMENT";

        paymentFormContainer.style.display = "block";
        addPaymentBtn.style.display = "none";

        paymentFormContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        alert(error.message);
        console.error("Edit Payment Error:", error);
    }
});


// ==============================
// DELETE PAYMENT
// ==============================

document.addEventListener("click", async (e) => {
    const deleteButton = e.target.closest(".delete-payment-btn");

    if (!deleteButton) return;

    const paymentId = deleteButton.dataset.id;
    const token = localStorage.getItem("adminToken");

    const confirmDelete = confirm(
        "Are you sure you want to delete this payment?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`${API_URL}/payments/${paymentId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to delete payment");
        }

        alert("Payment deleted successfully!");

        await loadPayments();

    } catch (error) {
        alert(error.message);
        console.error("Delete Payment Error:", error);
    }
});

// ==============================
// PAYMENT FORM OPEN / CLOSE
// ==============================

const addPaymentBtn = document.getElementById("addPaymentBtn");
const paymentFormContainer = document.getElementById("paymentFormContainer");
const cancelPaymentBtn = document.getElementById("cancelPaymentBtn");
const paymentForm = document.getElementById("paymentForm");

if (addPaymentBtn && paymentFormContainer) {
    addPaymentBtn.addEventListener("click", () => {
        paymentForm.reset();

        document.getElementById("paymentId").value = "";

        paymentFormContainer.style.display = "block";
        addPaymentBtn.style.display = "none";
    });
}

if (cancelPaymentBtn && paymentFormContainer) {
    cancelPaymentBtn.addEventListener("click", () => {
        paymentForm.reset();

        paymentFormContainer.style.display = "none";
        addPaymentBtn.style.display = "inline-block";
    });
}

// ==============================
// ADD PAYMENT
// ==============================

if (paymentForm) {
    paymentForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const token = localStorage.getItem("adminToken");
        const saveButton = document.getElementById("savePaymentBtn");
        const paymentId = document.getElementById("paymentId").value;
        const paymentData = {
            member_id: paymentMember.value,
            membership_id: paymentMembership.value,
            amount: paymentAmount.value,
            payment_date: document.getElementById("paymentDate").value,
            payment_method: document.getElementById("paymentMethod").value,
            payment_status: document.getElementById("paymentStatus").value,
            transaction_id: document.getElementById("transactionId").value.trim()
        };

        try {
            if (!token) {
                window.location.href = "login.html";
                return;
            }

            saveButton.disabled = true;
            saveButton.textContent = "SAVING...";

            const response = await fetch(
        paymentId
        ? `${API_URL}/payments/${paymentId}`
        : `${API_URL}/payments`,
    {
        method: paymentId ? "PUT" : "POST",

        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },

        body: JSON.stringify(paymentData)
    }
);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to save payment");
            }

            alert(
                 paymentId
                     ? "Payment updated successfully!"
                     : "Payment saved successfully!"
             );

            paymentForm.reset();
            paymentFormContainer.style.display = "none";
            addPaymentBtn.style.display = "inline-block";

            await loadPayments();

        } catch (error) {
            alert(error.message);
            console.error("Save Payment Error:", error);

        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "SAVE PAYMENT";
        }
    });
}

// ==============================
// LOAD PAYMENT OPTIONS ON PAGE
// ==============================

if (document.getElementById("paymentsTableBody")) {
    loadPaymentOptions();
    loadPayments();
}

// ==============================
// MEMBERSHIP MANAGEMENT
// ==============================

async function loadMemberships() {
    const tableBody = document.getElementById("membershipsTableBody");

    if (!tableBody) return;

    const token = localStorage.getItem("adminToken");

    try {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Loading Memberships...</td>
            </tr>
        `;

        const response = await fetch(`${API_URL}/memberships`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load memberships");
        }

        tableBody.innerHTML = "";

        if (!data.memberships || data.memberships.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">No Membership Plans Found</td>
                </tr>
            `;
            return;
        }

        data.memberships.forEach(membership => {
            const row = document.createElement("tr");

            const values = [
                membership.id,
                membership.plan_name,
                membership.duration + " Days",
                "₹" + membership.price,
                membership.status,
                membership.description || "-"
            ];

            values.forEach(value => {
                const td = document.createElement("td");
                td.textContent = value;
                row.appendChild(td);
            });

            const actionTd = document.createElement("td");

            actionTd.innerHTML = `
                <button class="edit-membership-btn" data-id="${membership.id}">
                    EDIT
                </button>

                <button class="delete-membership-btn" data-id="${membership.id}">
                    DELETE
                </button>
            `;

            row.appendChild(actionTd);
            tableBody.appendChild(row);
        });

    } catch (error) {
        console.error("Load Memberships Error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Failed to load memberships</td>
            </tr>
        `;
    }
}


// LOAD MEMBERSHIPS PAGE

if (document.getElementById("membershipsTableBody")) {
    loadMemberships();
}


// ==============================
// EDIT MEMBERSHIP
// ==============================

async function editMembership(id) {
    const token = localStorage.getItem("adminToken");

    try {
        const response = await fetch(`${API_URL}/memberships/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to fetch membership");
        }

        const membership = data.membership;

        if (!membership) {
            throw new Error("Membership not found");
        }

        document.getElementById("membershipId").value = membership.id;
        document.getElementById("planName").value = membership.plan_name;
        document.getElementById("planDuration").value = membership.duration;
        document.getElementById("planPrice").value = membership.price;
        document.getElementById("planStatus").value = membership.status;
        document.getElementById("planDescription").value =
            membership.description || "";

        document.getElementById("membershipFormTitle").textContent =
            "EDIT MEMBERSHIP";

        document.getElementById("saveMembershipBtn").textContent =
            "UPDATE MEMBERSHIP";

        document.getElementById("membershipFormContainer").style.display =
            "block";

        document.getElementById("membershipFormContainer").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        console.error("Edit Membership Error:", error);
        alert(error.message);
    }
}


// ==============================
// DELETE MEMBERSHIP
// ==============================

async function deleteMembership(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this membership plan?"
    );

    if (!confirmDelete) return;

    const token = localStorage.getItem("adminToken");

    try {
        const response = await fetch(`${API_URL}/memberships/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to delete membership");
        }

        alert("Membership deleted successfully!");

        await loadMemberships();

    } catch (error) {
        console.error("Delete Membership Error:", error);
        alert(error.message);
    }
}


// ==============================
// MEMBERSHIP EDIT / DELETE BUTTONS
// ==============================

document.addEventListener("click", (e) => {

    const editButton = e.target.closest(".edit-membership-btn");

    if (editButton) {
        editMembership(editButton.dataset.id);
        return;
    }

    const deleteButton = e.target.closest(".delete-membership-btn");

    if (deleteButton) {
        deleteMembership(deleteButton.dataset.id);
    }

});


// ==============================
// ADD / UPDATE MEMBERSHIP
// ==============================

const addMembershipBtn = document.getElementById("addMembershipBtn");
const membershipFormContainer = document.getElementById("membershipFormContainer");
const membershipForm = document.getElementById("membershipForm");
const cancelMembershipBtn = document.getElementById("cancelMembershipBtn");

if (addMembershipBtn && membershipForm) {

    // OPEN ADD FORM

    addMembershipBtn.addEventListener("click", () => {

        membershipForm.reset();

        document.getElementById("membershipId").value = "";

        document.getElementById("membershipFormTitle").textContent =
            "ADD NEW MEMBERSHIP";

        document.getElementById("saveMembershipBtn").textContent =
            "SAVE MEMBERSHIP";

        membershipFormContainer.style.display = "block";

    });


    // CANCEL FORM

    if (cancelMembershipBtn) {
        cancelMembershipBtn.addEventListener("click", () => {

            membershipForm.reset();

            document.getElementById("membershipId").value = "";

            membershipFormContainer.style.display = "none";

        });
    }


    // SAVE / UPDATE MEMBERSHIP

    membershipForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const token = localStorage.getItem("adminToken");

        const membershipId =
            document.getElementById("membershipId").value;

        const saveButton =
            document.getElementById("saveMembershipBtn");

        const membershipData = {
            plan_name: document.getElementById("planName").value.trim(),
            duration: document.getElementById("planDuration").value,
            price: document.getElementById("planPrice").value,
            status: document.getElementById("planStatus").value,
            description: document.getElementById("planDescription").value.trim()
        };

        try {

            if (!token) {
                window.location.href = "login.html";
                return;
            }

            if (
                !membershipData.plan_name ||
                !membershipData.duration ||
                membershipData.price === ""
            ) {
                throw new Error("Please fill all required fields");
            }

            saveButton.disabled = true;

            saveButton.textContent = membershipId
                ? "UPDATING..."
                : "SAVING...";

            const url = membershipId
                ? `${API_URL}/memberships/${membershipId}`
                : `${API_URL}/memberships`;

            const method = membershipId ? "PUT" : "POST";

            const response = await fetch(url, {
                method: method,

                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },

                body: JSON.stringify(membershipData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Membership operation failed");
            }

            alert(
                membershipId
                    ? "Membership Updated Successfully!"
                    : "Membership Added Successfully!"
            );

            membershipForm.reset();

            document.getElementById("membershipId").value = "";

            document.getElementById("membershipFormTitle").textContent =
                "ADD NEW MEMBERSHIP";

            membershipFormContainer.style.display = "none";

            await loadMemberships();

        } catch (error) {

            console.error("Membership Save Error:", error);
            alert(error.message);

        } finally {

            saveButton.disabled = false;

            saveButton.textContent =
                document.getElementById("membershipId").value
                    ? "UPDATE MEMBERSHIP"
                    : "SAVE MEMBERSHIP";

        }

    });

}
