
const STORAGE_KEY = "woodtrackCustomers";

function getCustomers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

function saveCustomers(customers) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
}

function money(value) {
    return "₹" + Number(value || 0).toFixed(2);
}

function today() {
    const date = new Date();
    const offset = date.getTimezoneOffset();

    return new Date(date.getTime() - offset * 60000)
        .toISOString().split("T")[0];
}

// CUSTOMER ENTRY PAGE
if (document.getElementById("woodRows")) {

    const woodRows = document.getElementById("woodRows");
    const paymentRows = document.getElementById("paymentRows");

    const purchaseDate = document.getElementById("purchaseDate");
    const vehicleInput = document.getElementById("vehicleCharges");
    const gstInput = document.getElementById("gstCharges");
    const saveButton = document.getElementById("saveCustomer");

    // Check whether we are adding or editing
    const params = new URLSearchParams(window.location.search);
    const editId = params.get("id");

    let editingCustomer = null;

    if (editId !== null) {
        editingCustomer = getCustomers().find(
            customer => String(customer.id) === editId
        );

        if (!editingCustomer) {
            alert("Customer record not found.");
            window.location.href = "index.html";
        }
    }

    // Create a wood row
    function addWoodRow(wood = {}) {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <div class="size-inputs">
                    <input type="number" class="breadth"
                        placeholder="Breadth" min="0" step="any">
                    <span>×</span>
                    <input type="number" class="thickness"
                        placeholder="Thickness" min="0" step="any">
                </div>
            </td>

            <td>
                <input type="number" class="feet"
                    placeholder="Feet" min="0" step="any">
            </td>

            <td>
                <input type="number" class="rate"
                    placeholder="Rate" min="0" step="any">
            </td>

            <td class="amount-cell">₹0.00</td>

            <td>
                <button type="button" class="remove-btn">×</button>
            </td>
        `;

        row.querySelector(".breadth").value = wood.breadth ?? "";
        row.querySelector(".thickness").value = wood.thickness ?? "";
        row.querySelector(".feet").value = wood.feet ?? "";
        row.querySelector(".rate").value = wood.rate ?? "";

        woodRows.appendChild(row);
    }

    // Create a payment row
    function addPaymentRow(payment = {}) {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <input type="date" class="payment-date">
            </td>

            <td>
                <input type="number" class="payment-amount"
                    placeholder="Enter amount" min="0" step="any">
            </td>

            <td>
                <select class="payment-method">
                    <option value="GPay">GPay</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Other">Other</option>
                </select>
            </td>

            <td>
                <button type="button" class="remove-btn">×</button>
            </td>
        `;

        row.querySelector(".payment-date").value =
            payment.date || today();

        row.querySelector(".payment-amount").value =
            payment.amount ?? "";

        row.querySelector(".payment-method").value =
            payment.method || "GPay";

        paymentRows.appendChild(row);
    }

    // Calculate all amounts
    function calculate() {

        let woodTotal = 0;

        document.querySelectorAll("#woodRows tr").forEach(row => {

            const feet = Number(row.querySelector(".feet").value) || 0;
            const rate = Number(row.querySelector(".rate").value) || 0;

            const amount = feet * rate;

            row.querySelector(".amount-cell").textContent =
                money(amount);

            woodTotal += amount;
        });

        const vehicleCharges = Number(vehicleInput.value) || 0;
const gstCharges = Number(gstInput.value) || 0;

const grandTotal = woodTotal + vehicleCharges + gstCharges;

        let paid = 0;

        document.querySelectorAll("#paymentRows tr").forEach(row => {
            const amount = Number(
                row.querySelector(".payment-amount").value
            ) || 0;

            paid += amount;
        });

        const balance = grandTotal - paid;

        document.getElementById("totalAmount").textContent =
            money(woodTotal);

        document.getElementById("grandTotal").textContent =
            money(grandTotal);

        document.getElementById("totalPaid").textContent =
            money(paid);

        document.getElementById("balanceAmount").textContent =
            money(balance);
    }

    // Add rows
    document.getElementById("addWood")
        .addEventListener("click", () => {
            addWoodRow();
            calculate();
        });

    document.getElementById("addPayment")
        .addEventListener("click", () => {
            addPaymentRow();
            calculate();
        });

    // Recalculate when any entry changes
    document.addEventListener("input", function(event) {
        if (
            event.target.closest("#woodRows") ||
            event.target.closest("#paymentRows") ||
            event.target.id === "vehicleCharges"
            || event.target.id === "gstCharges"
        ) {
            calculate();
        }
    });

    document.addEventListener("change", function(event) {
        if (
            event.target.closest("#woodRows") ||
            event.target.closest("#paymentRows") ||
            event.target.id === "vehicleCharges"
        ) {
            calculate();
        }
    });

    // Remove rows
    document.addEventListener("click", function(event) {
        if (event.target.classList.contains("remove-btn")) {
            event.target.closest("tr").remove();
            calculate();
        }
    });

    // Load an existing customer for editing
    if (editingCustomer) {

        document.getElementById("pageTitle").textContent =
            "Edit Customer";

        saveButton.textContent = "Update Customer";

        document.getElementById("customerName").value =
            editingCustomer.name || "";

        purchaseDate.value = editingCustomer.date || today();

        vehicleInput.value =
            editingCustomer.vehicleCharges ?? "";
        gstInput.value =
    editingCustomer.gstCharges ?? "";
        (editingCustomer.woods || []).forEach(wood => {
            addWoodRow(wood);
        });

        (editingCustomer.payments || []).forEach(payment => {
            addPaymentRow(payment);
        });

    } else {
        purchaseDate.value = today();
    }

    // Add an initial row if the table is empty
    if (woodRows.children.length === 0) {
        addWoodRow();
    }

    if (paymentRows.children.length === 0) {
        addPaymentRow();
    }

    calculate();

    // Save new customer or update existing customer
    saveButton.addEventListener("click", function() {

        const name =
            document.getElementById("customerName").value.trim();

        const date = purchaseDate.value;

        if (!name || !date) {
            alert("Please enter customer name and purchase date.");
            return;
        }

        // Collect wood details
        const woods = [];
        let invalidWood = false;

        document.querySelectorAll("#woodRows tr").forEach(row => {

            const breadth = row.querySelector(".breadth").value;
            const thickness = row.querySelector(".thickness").value;
            const feet = row.querySelector(".feet").value;
            const rate = row.querySelector(".rate").value;

            if (
                breadth === "" &&
                thickness === "" &&
                feet === "" &&
                rate === ""
            ) {
                return;
            }

            if (
                breadth === "" || thickness === "" ||
                feet === "" || rate === "" ||
                !Number.isFinite(Number(breadth)) ||
                !Number.isFinite(Number(thickness)) ||
                !Number.isFinite(Number(feet)) ||
                !Number.isFinite(Number(rate)) ||
                Number(breadth) <= 0 ||
                Number(thickness) <= 0 ||
                Number(feet) <= 0 ||
                Number(rate) < 0
            ) {
                invalidWood = true;
                return;
            }

            woods.push({
                breadth: Number(breadth),
                thickness: Number(thickness),
                feet: Number(feet),
                rate: Number(rate),
                amount: Number(feet) * Number(rate)
            });
        });

        if (invalidWood || woods.length === 0) {
            alert("Please complete every wood size row correctly.");
            return;
        }

        // Validate optional vehicle charges
        const vehicleCharges =
            vehicleInput.value === "" ? 0 : Number(vehicleInput.value);

        if (
            !Number.isFinite(vehicleCharges) ||
            vehicleCharges < 0
        ) {
            alert("Please enter valid vehicle charges.");
            return;
        }

        // Collect payment details
        const payments = [];
        let invalidPayment = false;

        document.querySelectorAll("#paymentRows tr").forEach(row => {

            const paymentDate =
                row.querySelector(".payment-date").value;

            const amount =
                row.querySelector(".payment-amount").value;

            const method =
                row.querySelector(".payment-method").value;

            if (amount === "") return;

            if (
                !paymentDate ||
                !Number.isFinite(Number(amount)) ||
                Number(amount) <= 0
            ) {
                invalidPayment = true;
                return;
            }

            payments.push({
                date: paymentDate,
                amount: Number(amount),
                method: method
            });
        });

        if (invalidPayment) {
            alert("Please check the payment date and amount.");
            return;
        }

        // Calculate final totals
        const woodTotal = woods.reduce(
            (sum, item) => sum + item.amount, 0
        );

        const gstCharges = Number(gstInput.value) || 0;

const total = woodTotal + vehicleCharges + gstCharges;

        const paid = payments.reduce(
            (sum, item) => sum + item.amount, 0
        );

        const balance = total - paid;

        const customer = {
            id: editingCustomer ? editingCustomer.id : Date.now(),
            name: name,
            date: date,
            woods: woods,
            woodTotal: woodTotal,
            vehicleCharges: vehicleCharges,
            gstCharges: gstCharges,
            payments: payments,
            total: total,
            paid: paid,
            balance: balance
        };

        const customers = getCustomers();

        if (editingCustomer) {

            const index = customers.findIndex(
                item => String(item.id) === String(editingCustomer.id)
            );

            if (index === -1) {
                alert("Customer record could not be found.");
                return;
            }

            customers[index] = customer;

        } else {
            customers.push(customer);
        }

        saveCustomers(customers);

        alert(
            editingCustomer
                ? "Customer updated successfully!"
                : "Customer saved successfully!"
        );

        window.location.href = "index.html";
    });
}


// DASHBOARD
if (document.getElementById("customerList")) {

    const customerList = document.getElementById("customerList");
    const search = document.getElementById("searchCustomer");

    const customers = getCustomers();

    function displayCustomers(filter = "") {

        customerList.innerHTML = "";

        const filtered = customers.filter(customer =>
            (customer.name || "")
                .toLowerCase()
                .includes(filter.toLowerCase())
        );

        document.getElementById("emptyMessage").style.display =
            filtered.length ? "none" : "block";

        filtered.forEach(customer => {

            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = customer.name;

            const dateCell = document.createElement("td");
            dateCell.textContent = customer.date;

            // Old records remain compatible
            const total = Number(customer.total ?? customer.woodTotal ?? 0);
            const paid = Number(customer.paid ?? 0);
            const balance = Number(customer.balance ?? (total - paid));

            const totalCell = document.createElement("td");
            totalCell.textContent = money(total);

            const paidCell = document.createElement("td");
            paidCell.textContent = money(paid);

            const balanceCell = document.createElement("td");
            balanceCell.textContent = money(balance);

            
const actionCell = document.createElement("td");

// Edit button
const editButton = document.createElement("button");
editButton.type = "button";
editButton.textContent = "Edit";
editButton.className = "edit-btn";

editButton.addEventListener("click", function() {
    window.location.href =
        "customer.html?id=" + encodeURIComponent(customer.id);
});

// Delete button
const deleteButton = document.createElement("button");
deleteButton.type = "button";
deleteButton.textContent = "Delete";
deleteButton.className = "delete-btn";

deleteButton.addEventListener("click", function() {
    const confirmDelete = confirm(
        "Are you sure you want to delete this customer and all their records?"
    );

    if (!confirmDelete) {
        return;
    }

    const updatedCustomers = getCustomers().filter(
        item => String(item.id) !== String(customer.id)
    );

    saveCustomers(updatedCustomers);

    alert("Customer deleted successfully!");

    window.location.reload();
});

actionCell.appendChild(editButton);
actionCell.appendChild(deleteButton);

            row.append(
                nameCell,
                dateCell,
                totalCell,
                paidCell,
                balanceCell,
                actionCell
            );

            customerList.appendChild(row);
        });
    }

    const totalSales = customers.reduce(
        (sum, customer) =>
            sum + Number(customer.total ?? customer.woodTotal ?? 0), 0
    );

    const pending = customers.reduce(
        (sum, customer) => {
            const total = Number(
                customer.total ?? customer.woodTotal ?? 0
            );

            const paid = Number(customer.paid ?? 0);

            return sum + Number(customer.balance ?? (total - paid));
        },
        0
    );

    document.getElementById("customerCount").textContent =
        customers.length;

    document.getElementById("totalSales").textContent =
        money(totalSales);

    document.getElementById("pendingBalance").textContent =
        money(pending);

    search.addEventListener("input", function() {
        displayCustomers(search.value);
    });

    displayCustomers();
}
