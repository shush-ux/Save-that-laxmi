document.addEventListener("DOMContentLoaded", function () {

    const START_YEAR = 2026;
    const LAST_YEAR = 2035;

    const categories = [
        "Food",
        "Travel",
        "Shopping",
        "Entertainment",
        "Miscellaneous"
    ];

    const colors = {
        Food: "#f6b6c8",
        Travel: "#b9dff5",
        Shopping: "#d8bced",
        Entertainment: "#b8e0d2",
        Miscellaneous: "#f5d6a6"
    };


    // =========================
    // LOAD DATA
    // =========================

    let data = {
        received: {},
        expenses: []
    };

    try {
        const saved = localStorage.getItem("saveThatLakshmi");

        if (saved) {
            data = JSON.parse(saved);
        }
    } catch (error) {
        data = {
            received: {},
            expenses: []
        };
    }

    if (!data.received) {
        data.received = {};
    }

    if (!Array.isArray(data.expenses)) {
        data.expenses = [];
    }


    // =========================
    // HTML ELEMENTS
    // =========================

    const monthSelect =
        document.getElementById("monthSelect");

    const selectedMonth =
        document.getElementById("selectedMonth");

    const monthlySpent =
        document.getElementById("monthlySpent");

    const dailyMoney =
        document.getElementById("dailyMoney");

    const expenseInput =
        document.getElementById("expense");

    const categorySelect =
        document.getElementById("category");

    const moneyForm =
        document.getElementById("moneyForm");

    const expenseForm =
        document.getElementById("expenseForm");

    const moneyStatus =
        document.getElementById("moneyStatus");

    const expenseStatus =
        document.getElementById("expenseStatus");

    const totalReceived =
        document.getElementById("totalReceived");

    const totalExpenses =
        document.getElementById("totalExpenses");

    const difference =
        document.getElementById("difference");

    const pieChart =
        document.getElementById("pieChart");

    const legend =
        document.getElementById("legend");

    const expenseHistory =
        document.getElementById("expenseHistory");

    const monthlySpending =
        document.getElementById("monthlySpending");


    // =========================
    // MONTHS
    // =========================

    const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December"
    ];

    for (
        let year = START_YEAR;
        year <= LAST_YEAR;
        year++
    ) {

        for (
            let month = 0;
            month < 12;
            month++
        ) {

            const option =
                document.createElement("option");

            option.value =
                year +
                "-" +
                String(month + 1).padStart(2, "0");

            option.textContent =
                monthNames[month] +
                " " +
                year;

            monthSelect.appendChild(option);
        }
    }


    const today = new Date();

    const currentYear =
        Math.max(
            today.getFullYear(),
            START_YEAR
        );

    const currentMonth =
        today.getMonth();

    monthSelect.value =
        currentYear +
        "-" +
        String(currentMonth + 1).padStart(2, "0");


    // =========================
    // SAVE DATA
    // =========================

    function saveData() {

        localStorage.setItem(
            "saveThatLakshmi",
            JSON.stringify(data)
        );

    }


    // =========================
    // MONEY FORMAT
    // =========================

    function money(amount) {

        return "₹" +
            Number(amount).toFixed(2);

    }


    function getSelectedMonth() {

        return monthSelect.value;

    }


    // =========================
    // MONTH TITLE
    // =========================

    function updateMonthTitle() {

        const parts =
            getSelectedMonth().split("-");

        const year =
            Number(parts[0]);

        const month =
            Number(parts[1]) - 1;

        selectedMonth.textContent =
            monthNames[month] +
            " " +
            year;

    }


    // =========================
    // MONTHLY EXPENSES
    // =========================

    function getMonthlyExpenses() {

        const month =
            getSelectedMonth();

        return data.expenses.filter(
            function (expense) {

                return expense.month === month;

            }
        );

    }


    // =========================
    // MONTHLY RECEIVED
    // =========================

    function getMonthlyReceived() {

        return Number(
            data.received[
                getSelectedMonth()
            ] || 0
        );

    }


    // =========================
    // MONTHLY SPENDING
    // =========================

    function updateMonthlySpending() {

        if (!monthlySpending) {
            return;
        }

        const totals = {};

        // Create every month from January 2026
        // through the current month.

        const startDate =
            new Date(2026, 0, 1);

        const currentDate =
            new Date();

        let current =
            new Date(startDate);

        while (current <= currentDate) {

            const key =
                current.getFullYear() +
                "-" +
                String(
                    current.getMonth() + 1
                ).padStart(2, "0");

            totals[key] = 0;

            current.setMonth(
                current.getMonth() + 1
            );
        }


        // Use the EXISTING expenses
        // saved by Lakshmi.

        data.expenses.forEach(
            function (expense) {

                const month =
                    expense.month;

                if (
                    totals[month] !== undefined
                ) {

                    totals[month] +=
                        Number(expense.amount) || 0;

                }

            }
        );


        monthlySpending.innerHTML = "";


        Object.keys(totals).forEach(
            function (key) {

                const parts =
                    key.split("-");

                const year =
                    Number(parts[0]);

                const month =
                    Number(parts[1]) - 1;

                const monthName =
                    monthNames[month];


                const row =
                    document.createElement("div");

                row.className =
                    "monthly-row";


                const name =
                    document.createElement("span");

                name.textContent =
                    monthName +
                    " " +
                    year;


                const amount =
                    document.createElement("strong");

                amount.textContent =
                    money(totals[key]);


                row.appendChild(name);

                row.appendChild(amount);

                monthlySpending.appendChild(row);

            }
        );

    }


    // =========================
    // UPDATE APP
    // =========================

    function updateApp() {

        updateMonthTitle();

        const expenses =
            getMonthlyExpenses();

        const received =
            getMonthlyReceived();

        let spent = 0;

        expenses.forEach(
            function (expense) {

                spent +=
                    Number(expense.amount);

            }
        );

        const remaining =
            received - spent;


        totalReceived.textContent =
            money(received);

        totalExpenses.textContent =
            money(spent);

        difference.textContent =
            money(remaining);

        monthlySpent.textContent =
            money(spent);


        updatePieChart(expenses);

        updateHistory(expenses);

        // Update monthly spending
        // whenever the app changes.

        updateMonthlySpending();

    }


    // =========================
    // ADD MONEY
    // =========================

    moneyForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const amount =
                parseFloat(
                    dailyMoney.value
                        .replace(/[^0-9.]/g, "")
                );


            if (
                !Number.isFinite(amount) ||
                amount <= 0
            ) {

                moneyStatus.textContent =
                    "Please enter a valid amount 💗";

                dailyMoney.focus();

                return;

            }


            const month =
                getSelectedMonth();


            if (!data.received[month]) {

                data.received[month] = 0;

            }


            data.received[month] +=
                Number(amount.toFixed(2));


            saveData();


            moneyStatus.textContent =
                money(amount) +
                " added! 💰";


            dailyMoney.value = "";

            dailyMoney.focus();


            updateApp();

        }
    );


    // =========================
    // ADD EXPENSE
    // =========================

    expenseForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const amount =
                parseFloat(
                    expenseInput.value
                        .replace(/[^0-9.]/g, "")
                );


            if (
                !Number.isFinite(amount) ||
                amount <= 0
            ) {

                expenseStatus.textContent =
                    "Please enter a valid expense 💗";

                expenseInput.focus();

                return;

            }


            const expense = {

                id:
                    Date.now() +
                    Math.random(),

                amount:
                    Number(
                        amount.toFixed(2)
                    ),

                category:
                    categorySelect.value,

                month:
                    getSelectedMonth(),

                date:
                    new Date().toISOString()

            };


            data.expenses.push(expense);


            saveData();


            expenseStatus.textContent =
                money(amount) +
                " added to " +
                categorySelect.value +
                "! 🌸";


            expenseInput.value = "";

            expenseInput.focus();


            updateApp();

        }
    );


    // =========================
    // PIE CHART
    // =========================

    function updatePieChart(expenses) {

        const totals = {

            Food: 0,

            Travel: 0,

            Shopping: 0,

            Entertainment: 0,

            Miscellaneous: 0

        };


        expenses.forEach(
            function (expense) {

                if (
                    totals[expense.category]
                    !== undefined
                ) {

                    totals[expense.category] +=
                        Number(expense.amount);

                }

            }
        );


        let total = 0;


        categories.forEach(
            function (category) {

                total +=
                    totals[category];

            }
        );


        if (total === 0) {

            pieChart.style.background =
                "#eee5ff";

            legend.innerHTML =
                "<div class='legend-item'>" +
                "Add an expense to see your chart 🌸" +
                "</div>";

            return;

        }


        let angle = 0;

        const pieces = [];


        legend.innerHTML = "";


        categories.forEach(
            function (category) {

                const value =
                    totals[category];


                if (value <= 0) {

                    return;

                }


                const start =
                    angle;


                const end =
                    angle +
                    (value / total) * 360;


                pieces.push(
                    colors[category] +
                    " " +
                    start +
                    "deg " +
                    end +
                    "deg"
                );


                angle = end;


                const item =
                    document.createElement("div");

                item.className =
                    "legend-item";

                item.style.backgroundColor =
                    colors[category];


                const name =
                    document.createElement("span");

                name.textContent =
                    category;


                const amount =
                    document.createElement("strong");

                amount.textContent =
                    money(value);


                item.appendChild(name);

                item.appendChild(amount);

                legend.appendChild(item);

            }
        );


        pieChart.style.background =
            "conic-gradient(" +
            pieces.join(",") +
            ")";

    }


    // =========================
    // EXPENSE HISTORY
    // =========================

    function updateHistory(expenses) {

        if (expenses.length === 0) {

            expenseHistory.innerHTML =
                "<p class='empty-history'>" +
                "No expenses recorded yet 🌸" +
                "</p>";

            return;

        }


        expenseHistory.innerHTML = "";


        const sorted =
            [...expenses].reverse();


        sorted.forEach(
            function (expense) {

                const item =
                    document.createElement("div");

                item.className =
                    "expense-item";


                // COLOR DOT

                const colorDot =
                    document.createElement("span");

                colorDot.className =
                    "expense-color";

                colorDot.style.backgroundColor =
                    colors[expense.category] ||
                    "#d8bced";


                // INFORMATION

                const info =
                    document.createElement("div");

                info.className =
                    "expense-info";


                // CATEGORY

                const category =
                    document.createElement("span");

                category.className =
                    "expense-category";

                category.textContent =
                    expense.category;


                // DATE + TIME

                const time =
                    document.createElement("span");

                time.className =
                    "expense-time";


                const date =
                    new Date(expense.date);


                time.textContent =
                    date.toLocaleDateString(
                        "en-IN"
                    ) +
                    " • " +
                    date.toLocaleTimeString(
                        "en-IN",
                        {
                            hour: "2-digit",
                            minute: "2-digit"
                        }
                    );


                info.appendChild(category);

                info.appendChild(time);


                // AMOUNT

                const amount =
                    document.createElement("span");

                amount.className =
                    "expense-amount";

                amount.textContent =
                    money(expense.amount);


                // EDIT BUTTON

                const editButton =
                    document.createElement("button");

                editButton.className =
                    "edit-expense";

                editButton.textContent =
                    "✏️";

                editButton.title =
                    "Edit expense";


                editButton.addEventListener(
                    "click",
                    function () {

                        editExpense(expense.id);

                    }
                );


                // DELETE BUTTON

                const deleteButton =
                    document.createElement("button");

                deleteButton.className =
                    "delete-expense";

                deleteButton.textContent =
                    "🗑️";

                deleteButton.title =
                    "Delete expense";


                deleteButton.addEventListener(
                    "click",
                    function () {

                        deleteExpense(expense.id);

                    }
                );


                // ADD EVERYTHING

                item.appendChild(colorDot);

                item.appendChild(info);

                item.appendChild(amount);

                item.appendChild(editButton);

                item.appendChild(deleteButton);

                expenseHistory.appendChild(item);

            }
        );

    }


    // =========================
    // EDIT EXPENSE
    // =========================

    function editExpense(id) {

        const expense =
            data.expenses.find(
                function (item) {

                    return item.id === id;

                }
            );


        if (!expense) {

            return;

        }


        const overlay =
            document.createElement("div");

        overlay.className =
            "edit-overlay";


        const box =
            document.createElement("div");

        box.className =
            "edit-box";


        box.innerHTML = `

            <h3>Edit Expense ✏️</h3>

            <label>Amount</label>

            <input
                type="number"
                id="editAmount"
                value="${Number(expense.amount).toFixed(2)}"
                step="0.01"
                min="0"
            >

            <label>Category</label>

            <select id="editCategory">

                <option value="Food">
                    Food
                </option>

                <option value="Travel">
                    Travel
                </option>

                <option value="Shopping">
                    Shopping
                </option>

                <option value="Entertainment">
                    Entertainment
                </option>

                <option value="Miscellaneous">
                    Miscellaneous
                </option>

            </select>

            <div class="edit-buttons">

                <button id="saveEdit">
                    Save Changes 💗
                </button>

                <button id="cancelEdit">
                    Cancel
                </button>

            </div>

        `;


        overlay.appendChild(box);

        document.body.appendChild(overlay);


        document.getElementById(
            "editCategory"
        ).value =
            expense.category;


        // SAVE EDIT

        document.getElementById(
            "saveEdit"
        ).addEventListener(
            "click",
            function () {

                const newAmount =
                    parseFloat(
                        document.getElementById(
                            "editAmount"
                        ).value
                    );


                const newCategory =
                    document.getElementById(
                        "editCategory"
                    ).value;


                if (
                    !Number.isFinite(newAmount) ||
                    newAmount <= 0
                ) {

                    alert(
                        "Please enter a valid amount."
                    );

                    return;

                }


                expense.amount =
                    Number(
                        newAmount.toFixed(2)
                    );


                expense.category =
                    newCategory;


                saveData();

                overlay.remove();

                updateApp();

            }
        );


        // CANCEL EDIT

        document.getElementById(
            "cancelEdit"
        ).addEventListener(
            "click",
            function () {

                overlay.remove();

            }
        );

    }


    // =========================
    // DELETE EXPENSE
    // =========================

    function deleteExpense(id) {

        const expense =
            data.expenses.find(
                function (item) {

                    return item.id === id;

                }
            );


        if (!expense) {

            return;

        }


        const confirmed =
            confirm(
                "Delete " +
                expense.category +
                " expense of " +
                money(expense.amount) +
                "?"
            );


        if (!confirmed) {

            return;

        }


        data.expenses =
            data.expenses.filter(
                function (item) {

                    return item.id !== id;

                }
            );


        saveData();

        updateApp();

    }


    // =========================
    // CHANGE MONTH
    // =========================

    monthSelect.addEventListener(
        "change",
        function () {

            moneyStatus.textContent = "";

            expenseStatus.textContent = "";

            dailyMoney.value = "";

            expenseInput.value = "";

            updateApp();

        }
    );


    // =========================
    // START APP
    // =========================

    updateApp();

});