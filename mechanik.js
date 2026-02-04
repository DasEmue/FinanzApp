const roles = {
    "person-a": "Person A",
    "person-b": "Person B",
    supervisor: "Supervisor",
};

const pots = [
    { id: "wohnen", name: "Wohnen", inflow: 0, balance: 0, pending: 0 },
    { id: "essen", name: "Essen", inflow: 0, balance: 0, pending: 0 },
    { id: "versicherungen", name: "Versicherungen", inflow: 0, balance: 0, pending: 0 },
    { id: "kleidung", name: "Kleidung", inflow: 0, balance: 0, pending: 0 },
    { id: "sparen-lang", name: "Sparen langfristig", inflow: 0, balance: 0, pending: 0 },
    { id: "sparen-kurz", name: "Sparen kurzfristig", inflow: 0, balance: 0, pending: 0 },
    { id: "hobbys", name: "Hobbys", inflow: 0, balance: 0, pending: 0 },
    { id: "freizeit", name: "Freizeit", inflow: 0, balance: 0, pending: 0 },
    { id: "mobilitaet", name: "Mobilität", inflow: 0, balance: 0, pending: 0 },
];

let startBalance = 0;
let expenses = [];
let activeRole = "person-a";

const totalBalanceEl = document.getElementById("total-balance");
const roleSelect = document.getElementById("role");
const roleBadge = document.getElementById("role-badge");
const inflowList = document.getElementById("inflow-list");
const potsContainer = document.getElementById("pots");
const expensesContainer = document.getElementById("expenses");
const expenseForm = document.getElementById("expense-form");
const expensePotSelect = document.getElementById("expense-pot");
const applyStartButton = document.getElementById("apply-start");
const applyInflowsButton = document.getElementById("apply-inflows");
const startBalanceInput = document.getElementById("start-balance");

const formatCurrency = (value) =>
    value.toLocaleString("de-DE", { style: "currency", currency: "EUR" });

const findPot = (potId) => pots.find((pot) => pot.id === potId);

const renderInflowInputs = () => {
    inflowList.innerHTML = "";
    pots.forEach((pot) => {
        const wrapper = document.createElement("div");
        wrapper.className = "form-row";

        const label = document.createElement("label");
        label.textContent = pot.name;

        const input = document.createElement("input");
        input.type = "number";
        input.min = "0";
        input.step = "0.01";
        input.value = pot.inflow;
        input.disabled = activeRole !== "supervisor";
        input.addEventListener("input", (event) => {
            pot.inflow = Number(event.target.value || 0);
        });

        wrapper.append(label, input);
        inflowList.append(wrapper);
    });
};

const renderPotOptions = () => {
    expensePotSelect.innerHTML = "";
    pots.forEach((pot) => {
        const option = document.createElement("option");
        option.value = pot.id;
        option.textContent = pot.name;
        expensePotSelect.append(option);
    });
};

const renderPots = () => {
    potsContainer.innerHTML = "";
    pots.forEach((pot) => {
        const card = document.createElement("div");
        card.className = "pot-card";

        const info = document.createElement("div");
        info.innerHTML = `<strong>${pot.name}</strong><div class="expense-meta">Monatlicher Zufluss: ${formatCurrency(pot.inflow)}</div>`;

        const values = document.createElement("div");
        values.className = "pot-values";
        values.innerHTML = `
            <span>${formatCurrency(pot.balance)}</span>
            <span class="pending">Ausstehend: ${formatCurrency(pot.pending)}</span>
        `;

        card.append(info, values);
        potsContainer.append(card);
    });
};

const renderExpenses = () => {
    expensesContainer.innerHTML = "";

    if (expenses.length === 0) {
        expensesContainer.innerHTML = "<p class='helper'>Noch keine Ausgaben erfasst.</p>";
        return;
    }

    expenses
        .slice()
        .reverse()
        .forEach((expense) => {
            const item = document.createElement("div");
            item.className = "expense-item";

            const header = document.createElement("header");
            const title = document.createElement("strong");
            title.textContent = `${expense.potName} · ${formatCurrency(expense.amount)}`;
            const status = document.createElement("span");
            if (expense.status === "approved") {
                status.className = "approved";
                status.textContent = "verbucht";
            } else if (expense.status === "rejected") {
                status.className = "rejected";
                status.textContent = "abgelehnt";
            } else {
                status.className = "pending";
                status.textContent = "ausstehend";
            }

            header.append(title, status);

            const meta = document.createElement("div");
            meta.className = "expense-meta";
            meta.textContent = `${expense.note || "Ohne Bemerkung"} · ${roles[expense.createdBy]}`;

            const actionRow = document.createElement("div");
            actionRow.className = "action-row";

            if (activeRole === "supervisor" && expense.status === "pending") {
                const approveButton = document.createElement("button");
                approveButton.className = "approve";
                approveButton.textContent = "Freigeben";
                approveButton.addEventListener("click", () => approveExpense(expense.id));

                const rejectButton = document.createElement("button");
                rejectButton.className = "reject";
                rejectButton.textContent = "Ablehnen";
                rejectButton.addEventListener("click", () => rejectExpense(expense.id));

                actionRow.append(approveButton, rejectButton);
            }

            item.append(header, meta, actionRow);
            expensesContainer.append(item);
        });
};

const calculateTotalBalance = () =>
    pots.reduce((sum, pot) => sum + pot.balance, 0);

const renderTotalBalance = () => {
    totalBalanceEl.textContent = formatCurrency(calculateTotalBalance());
};

const renderAll = () => {
    roleBadge.textContent = roles[activeRole];
    renderInflowInputs();
    renderPotOptions();
    renderPots();
    renderExpenses();
    renderTotalBalance();

    const supervisorOnly = activeRole === "supervisor";
    applyInflowsButton.disabled = !supervisorOnly;
    applyStartButton.disabled = !supervisorOnly;
};

const applyStartBalance = () => {
    if (activeRole !== "supervisor") {
        return;
    }

    startBalance = Number(startBalanceInput.value || 0);
    const perPot = startBalance / pots.length || 0;
    pots.forEach((pot) => {
        pot.balance = perPot;
        pot.pending = 0;
    });
    expenses = [];
    renderAll();
};

const applyInflows = () => {
    if (activeRole !== "supervisor") {
        return;
    }

    pots.forEach((pot) => {
        pot.balance += pot.inflow;
    });
    renderAll();
};

const addExpense = (event) => {
    event.preventDefault();

    if (activeRole === "supervisor") {
        alert("Der Supervisor legt keine Ausgaben an.");
        return;
    }

    const potId = expensePotSelect.value;
    const note = document.getElementById("expense-note").value.trim();
    const amount = Number(document.getElementById("expense-value").value || 0);

    if (!potId || amount <= 0) {
        alert("Bitte Spartopf und Betrag angeben.");
        return;
    }

    const pot = findPot(potId);
    pot.pending += amount;

    const expense = {
        id: crypto.randomUUID(),
        potId,
        potName: pot.name,
        amount,
        note,
        status: "pending",
        createdBy: activeRole,
    };

    expenses.push(expense);
    expenseForm.reset();
    renderAll();
};

const approveExpense = (expenseId) => {
    const expense = expenses.find((item) => item.id === expenseId);
    if (!expense) return;

    expense.status = "approved";
    const pot = findPot(expense.potId);
    pot.pending -= expense.amount;
    pot.balance -= expense.amount;
    renderAll();
};

const rejectExpense = (expenseId) => {
    const expense = expenses.find((item) => item.id === expenseId);
    if (!expense) return;

    expense.status = "rejected";
    const pot = findPot(expense.potId);
    pot.pending -= expense.amount;
    renderAll();
};

roleSelect.addEventListener("change", (event) => {
    activeRole = event.target.value;
    renderAll();
});

applyStartButton.addEventListener("click", applyStartBalance);
applyInflowsButton.addEventListener("click", applyInflows);
expenseForm.addEventListener("submit", addExpense);

renderAll();
