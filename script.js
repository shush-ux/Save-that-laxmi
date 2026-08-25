document.addEventListener("DOMContentLoaded", function () {

    const START_YEAR = 2026;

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
        received: [],
        expenses: []
    };

    try {
        const saved = localStorage.getItem("saveThatLakshmi");

        if (saved) {
            data = JSON.parse(saved);
        }

    } catch (error) {
        data = {
            received: [],
            expenses: []
        };
    }


    if (!Array.isArray(data.expenses)) {
        data.expenses = [];
    }


    // Convert old received-money format
    if (!Array.isArray(data.received)) {

        const oldReceived = data.received || {};

        data.received = [];

        Object.keys(oldReceived).forEach(function (month) {

            const amount = Number(oldReceived[month]) || 0;

            if (amount > 0) {

                data.received.push({
                    id: Date.now() + Math.random(),
                    amount: Number(amount.toFixed(2)),
                    month: month
                });

            }

        });

        saveData();
    }


    // =========================
    // HTML ELEMENTS
    // =========================

    const selectedMonth =
        document.getElementById("selectedMonth");

    const monthlySpent =
        document.getElementById("monthlySpent");

    const dailyMoney =
        document.getElementById("dailyMoney");

    const expenseInput =
        document.getElementById("expense");

    const expenseDate =
        document.getElementById("expenseDate");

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

    const moneyHistory =
        document.getElementById("moneyHistory");

    const monthlySpending =
        document.getElementById("monthlySpending");


    // =========================
    // MONTH NAMES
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
            Number(amount || 0).toFixed(2);

    }


    // =========================
    // CURRENT MONTH
    // =========================

    function getCurrentMonth() {

        const today = new Date();

        return (
            today.getFullYear() +
            "-" +
            String(today.getMonth() + 1).padStart(2, "0")
        );

    }


    // =========================
    // UPDATE MONTH TITLE
    // =========================

    function updateMonthTitle() {

        const month = getCurrentMonth();

        const parts = month.split("-");

        const year = Number(parts[0]);

        const monthNumber = Number(parts[1]) - 1;

        if (selectedMonth) {

            selectedMonth.textContent =
                monthNames[monthNumber] +
                " " +
                year;

        }

    }


    // =========================
    // MONTHLY EXPENSES
    // =========================

    function getMonthlyExpenses() {

        const month = getCurrentMonth();

        return data.expenses.filter(function (expense) {

            return expense.month === month;

        });

    }


    // =========================
    // MONTHLY RECEIVED
    // =========================

    function getMonthlyReceived() {

        const month = getCurrentMonth();

        return data.received
            .filter(function (entry) {

                return entry.month === month;

            })
            .reduce(function (total, entry) {

                return total +
                    (Number(entry.amount) || 0);

            }, 0);

    }


    // =========================
    // UPDATE APP
    // =========================

    function updateApp() {

        updateMonthTitle();

        const expenses = getMonthlyExpenses();

        const received = getMonthlyReceived();

        let spent = 0;

        expenses.forEach(function (expense) {

            spent += Number(expense.amount) || 0;

        });


        const remaining = received - spent;


        if (totalReceived) {
            totalReceived.textContent = money(received);
        }

        if (totalExpenses) {
            totalExpenses.textContent = money(spent);
        }

        if (difference) {
            difference.textContent = money(remaining);
        }

        if (monthlySpent) {
            monthlySpent.textContent = money(spent);
        }


        updatePieChart(expenses);

        updateHistory(expenses);

        updateMoneyHistory();

        updateMonthlySpending();

    }


    // =========================
    // ADD MONEY
    // =========================

    if (moneyForm) {

        moneyForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const rawValue = dailyMoney.value.trim();

            const cleanedValue =
                rawValue.replace(/[^0-9.]/g, "");

            const amount = parseFloat(cleanedValue);


            if (
                !Number.isFinite(amount) ||
                amount <= 0
            ) {

                moneyStatus.textContent =
                    "Please enter a valid amount 💗";

                dailyMoney.focus();

                return;

            }


            const entry = {

                id:
                    Date.now() +
                    Math.random(),

                amount:
                    Number(
                        amount.toFixed(2)
                    ),

                month:
                    getCurrentMonth()

            };


            data.received.push(entry);

            saveData();


            moneyStatus.textContent =
                money(amount) +
                " added! 💰";


            dailyMoney.value = "";

            dailyMoney.focus();

            updateApp();

        });

    }


    // =========================
    // MONEY HISTORY
    // =========================

    function updateMoneyHistory() {

        if (!moneyHistory) {
            return;
        }


        const month = getCurrentMonth();


        const entries =
            data.received.filter(function (entry) {

                return entry.month === month;

            });


        if (entries.length === 0) {

            moneyHistory.innerHTML =
                "<p class='empty-history'>" +
                "No money received yet 🌸" +
                "</p>";

            return;

        }


        moneyHistory.innerHTML = "";


        const sorted = [...entries].reverse();


        sorted.forEach(function (entry) {

            const item =
                document.createElement("div");

            item.className = "money-item";


            // INFORMATION

            const info =
                document.createElement("div");

            info.className = "money-info";


            const label =
                document.createElement("span");

            label.className = "money-label";

            label.textContent =
                "Money received";


            info.appendChild(label);


            // AMOUNT

            const amount =
                document.createElement("strong");

            amount.className = "money-amount";

            amount.textContent =
                money(entry.amount);


            // EDIT BUTTON

            const editButton =
                document.createElement("button");

            editButton.className =
                "edit-money";

            editButton.textContent = "✏️";

            editButton.title =
                "Edit received money";

            editButton.type = "button";


            editButton.addEventListener(
                "click",
                function () {

                    editMoney(entry.id);

                }
            );


            // DELETE BUTTON

            const deleteButton =
                document.createElement("button");

            deleteButton.className =
                "delete-money";

            deleteButton.textContent = "🗑️";

            deleteButton.title =
                "Delete received money";

            deleteButton.type = "button";


            deleteButton.addEventListener(
                "click",
                function () {

                    deleteMoney(entry.id);

                }
            );


            item.appendChild(info);

            item.appendChild(amount);

            item.appendChild(editButton);

            item.appendChild(deleteButton);

            moneyHistory.appendChild(item);

        });

    }


    // =========================
    // EDIT MONEY
    // =========================

    function editMoney(id) {

        const entry =
            data.received.find(function (item) {

                return item.id === id;

            });


        if (!entry) {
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


        // IMPORTANT:
        // Use a regular text input.
        // This allows the user to completely
        // delete the old number and type a new one.

        box.innerHTML = `

            <h3>Edit Money Received ✏️</h3>

            <label for="editMoneyAmount">
                Amount
            </label>

            <input
                type="text"
                id="editMoneyAmount"
                value="${Number(entry.amount).toFixed(2)}"
                inputmode="decimal"
                autocomplete="off"
            >

            <div class="edit-buttons">

                <button
                    type="button"
                    id="saveMoneyEdit"
                >
                    Save Changes 💗
                </button>

                <button
                    type="button"
                    id="cancelMoneyEdit"
                >
                    Cancel
                </button>

            </div>

        `;


        overlay.appendChild(box);

        document.body.appendChild(overlay);


        const editInput =
            box.querySelector("#editMoneyAmount");

        const saveButton =
            box.querySelector("#saveMoneyEdit");

        const cancelButton =
            box.querySelector("#cancelMoneyEdit");


        // Put cursor inside input

        editInput.focus();

        editInput.select();


        // =========================
        // SAVE EDIT
        // =========================

        function saveMoneyEdit() {

            // Read the CURRENT value.
            // If the user deleted everything,
            // don't crash the website.

            const rawValue =
                editInput.value.trim();


            if (rawValue === "") {

                alert(
                    "Please enter an amount."
                );

                editInput.focus();

                return;

            }


            const cleanedValue =
                rawValue.replace(/[^0-9.]/g, "");


            const newAmount =
                parseFloat(cleanedValue);


            if (
                !Number.isFinite(newAmount) ||
                newAmount <= 0
            ) {

                alert(
                    "Please enter a valid amount."
                );

                editInput.focus();

                return;

            }


            // Update the actual entry

            entry.amount =
                Number(
                    newAmount.toFixed(2)
                );


            saveData();


            // Close popup

            overlay.remove();


            // Refresh website

            updateApp();

        }


        // =========================
        // BUTTON CLICK
        // =========================

        saveButton.addEventListener(
            "click",
            saveMoneyEdit
        );


        // =========================
        // CANCEL
        // =========================

        cancelButton.addEventListener(
            "click",
            function () {

                overlay.remove();

            }
        );


        // =========================
        // ENTER / ESCAPE
        // =========================

        editInput.addEventListener(
            "keydown",
            function (event) {

                if (event.key === "Enter") {

                    event.preventDefault();

                    saveMoneyEdit();

                }


                if (event.key === "Escape") {

                    event.preventDefault();

                    overlay.remove();

                }

            }
        );

    }


    // =========================
    // DELETE MONEY
    // =========================

    function deleteMoney(id) {

        const entry =
            data.received.find(function (item) {

                return item.id === id;

            });


        if (!entry) {
            return;
        }


        const confirmed =
            confirm(
                "Delete received money of " +
                money(entry.amount) +
                "?"
            );


        if (!confirmed) {
            return;
        }


        data.received =
            data.received.filter(function (item) {

                return item.id !== id;

            });


        saveData();

        updateApp();

    }


    // =========================
    // ADD EXPENSE
    // =========================

    if (expenseForm) {

        expenseForm.addEventListener(
            "submit",
            function (event) {

                event.preventDefault();


                const cleanedValue =
                    expenseInput.value
                        .replace(/[^0-9.]/g, "");


                const amount =
                    parseFloat(cleanedValue);


                if (
                    !Number.isFinite(amount) ||
                    amount <= 0
                ) {

                    expenseStatus.textContent =
                        "Please enter a valid expense 💗";

                    expenseInput.focus();

                    return;

                }


                const selectedDate =
                    expenseDate.value;


                if (!selectedDate) {

                    expenseStatus.textContent =
                        "Please choose a date 📅";

                    expenseDate.focus();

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
                        selectedDate.substring(0, 7),

                    date:
                        new Date(
                            selectedDate +
                            "T12:00:00"
                        ).toISOString()

                };


                data.expenses.push(expense);

                saveData();


                expenseStatus.textContent =
                    money(amount) +
                    " added to " +
                    categorySelect.value +
                    "! 🌸";


                expenseInput.value = "";


                const now = new Date();


                expenseDate.value =
                    now.getFullYear() +
                    "-" +
                    String(
                        now.getMonth() + 1
                    ).padStart(2, "0") +
                    "-" +
                    String(
                        now.getDate()
                    ).padStart(2, "0");


                expenseInput.focus();

                updateApp();

            }
        );

    }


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


        expenses.forEach(function (expense) {

            if (
                totals[expense.category] !== undefined
            ) {

                totals[expense.category] +=
                    Number(expense.amount) || 0;

            }

        });


        let total = 0;


        categories.forEach(function (category) {

            total += totals[category];

        });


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


        categories.forEach(function (category) {

            const value =
                totals[category];


            if (value <= 0) {
                return;
            }


            const start = angle;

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

        });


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


        sorted.forEach(function (expense) {

            const item =
                document.createElement("div");

            item.className =
                "expense-item";


            const colorDot =
                document.createElement("span");

            colorDot.className =
                "expense-color";

            colorDot.style.backgroundColor =
                colors[expense.category] ||
                "#d8bced";


            const info =
                document.createElement("div");

            info.className =
                "expense-info";


            const category =
                document.createElement("span");

            category.className =
                "expense-category";

            category.textContent =
                expense.category;


            const time =
                document.createElement("span");

            time.className =
                "expense-time";


            const date =
                new Date(expense.date);


            time.textContent =
                date.toLocaleDateString("en-IN") +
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


            const amount =
                document.createElement("span");

            amount.className =
                "expense-amount";

            amount.textContent =
                money(expense.amount);


            const editButton =
                document.createElement("button");

            editButton.className =
                "edit-expense";

            editButton.textContent = "✏️";

            editButton.title =
                "Edit expense";

            editButton.type = "button";


            editButton.addEventListener(
                "click",
                function () {

                    editExpense(expense.id);

                }
            );


            const deleteButton =
                document.createElement("button");

            deleteButton.className =
                "delete-expense";

            deleteButton.textContent = "🗑️";

            deleteButton.title =
                "Delete expense";

            deleteButton.type = "button";


            deleteButton.addEventListener(
                "click",
                function () {

                    deleteExpense(expense.id);

                }
            );


            item.appendChild(colorDot);

            item.appendChild(info);

            item.appendChild(amount);

            item.appendChild(editButton);

            item.appendChild(deleteButton);

            expenseHistory.appendChild(item);

        });

    }


    // =========================
    // EDIT EXPENSE
    // =========================

    function editExpense(id) {

        const expense =
            data.expenses.find(function (item) {

                return item.id === id;

            });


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

            <label for="editAmount">
                Amount
            </label>

            <input
                type="text"
                id="editAmount"
                value="${Number(expense.amount).toFixed(2)}"
                inputmode="decimal"
                autocomplete="off"
            >

            <label for="editCategory">
                Category
            </label>

            <select id="editCategory">

                <option value="Food">Food</option>

                <option value="Travel">Travel</option>

                <option value="Shopping">Shopping</option>

                <option value="Entertainment">
                    Entertainment
                </option>

                <option value="Miscellaneous">
                    Miscellaneous
                </option>

            </select>

            <div class="edit-buttons">

                <button
                    type="button"
                    id="saveEdit"
                >
                    Save Changes 💗
                </button>

                <button
                    type="button"
                    id="cancelEdit"
                >
                    Cancel
                </button>

            </div>

        `;


        overlay.appendChild(box);

        document.body.appendChild(overlay);


        const editInput =
            box.querySelector("#editAmount");

        const editCategory =
            box.querySelector("#editCategory");

        const saveButton =
            box.querySelector("#saveEdit");

        const cancelButton =
            box.querySelector("#cancelEdit");


        editInput.focus();

        editInput.select();

        editCategory.value =
            expense.category;


        function saveExpenseEdit() {

            const rawValue =
                editInput.value.trim();


            if (rawValue === "") {

                alert(
                    "Please enter an amount."
                );

                editInput.focus();

                return;

            }


            const cleanedValue =
                rawValue.replace(/[^0-9.]/g, "");


            const newAmount =
                parseFloat(cleanedValue);


            if (
                !Number.isFinite(newAmount) ||
                newAmount <= 0
            ) {

                alert(
                    "Please enter a valid amount."
                );

                editInput.focus();

                return;

            }


            expense.amount =
                Number(
                    newAmount.toFixed(2)
                );


            expense.category =
                editCategory.value;


            saveData();

            overlay.remove();

            updateApp();

        }


        saveButton.addEventListener(
            "click",
            saveExpenseEdit
        );


        cancelButton.addEventListener(
            "click",
            function () {

                overlay.remove();

            }
        );


        editInput.addEventListener(
            "keydown",
            function (event) {

                if (event.key === "Enter") {

                    event.preventDefault();

                    saveExpenseEdit();

                }


                if (event.key === "Escape") {

                    event.preventDefault();

                    overlay.remove();

                }

            }
        );

    }


    // =========================
    // DELETE EXPENSE
    // =========================

    function deleteExpense(id) {

        const expense =
            data.expenses.find(function (item) {

                return item.id === id;

            });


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
            data.expenses.filter(function (item) {

                return item.id !== id;

            });


        saveData();

        updateApp();

    }


    // =========================
    // DATE CHANGE
    // =========================

    if (expenseDate) {

        expenseDate.addEventListener(
            "change",
            function () {

                updateApp();

            }
        );

    }


    // =========================
    // ENTER KEY FOR EXPENSE
    // =========================

    if (expenseInput) {

        expenseInput.addEventListener(
            "keydown",
            function (event) {

                if (event.key === "Enter") {

                    event.preventDefault();

                    expenseForm.requestSubmit();

                }

            }
        );

    }


    // =========================
    // DEFAULT DATE
    // =========================

    if (expenseDate) {

        const today = new Date();

        expenseDate.value =
            today.getFullYear() +
            "-" +
            String(
                today.getMonth() + 1
            ).padStart(2, "0") +
            "-" +
            String(
                today.getDate()
            ).padStart(2, "0");

    }


    // =========================
    // MONTHLY SPENDING
    // =========================

    function updateMonthlySpending() {

        if (!monthlySpending) {
            return;
        }


        const totals = {};

        const startDate =
            new Date(START_YEAR, 0, 1);

        const today =
            new Date();

        const currentYear =
            today.getFullYear();

        const currentMonth =
            today.getMonth();

        let current =
            new Date(startDate);


        while (
            current.getFullYear() < currentYear ||
            (
                current.getFullYear() === currentYear &&
                current.getMonth() <= currentMonth
            )
        ) {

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


        data.expenses.forEach(function (expense) {

            if (
                totals[expense.month] !== undefined
            ) {

                totals[expense.month] +=
                    Number(expense.amount) || 0;

            }

        });


        monthlySpending.innerHTML = "";


        const currentKey =
            currentYear +
            "-" +
            String(
                currentMonth + 1
            ).padStart(2, "0");


        const currentRow =
            document.createElement("div");

        currentRow.className =
            "monthly-row current-month";


        const currentName =
            document.createElement("span");

        currentName.textContent =
            monthNames[currentMonth] +
            " " +
            currentYear;


        const currentAmount =
            document.createElement("strong");

        currentAmount.textContent =
            money(totals[currentKey] || 0);


        currentRow.appendChild(currentName);

        currentRow.appendChild(currentAmount);

        monthlySpending.appendChild(currentRow);


        const previousMonths =
            Object.keys(totals)
                .filter(function (key) {

                    return key !== currentKey;

                })
                .reverse();


        if (previousMonths.length === 0) {
            return;
        }


        const details =
            document.createElement("details");

        details.className =
            "previous-months";


        const summary =
            document.createElement("summary");

        summary.textContent =
            "View previous months";


        details.appendChild(summary);


        previousMonths.forEach(function (key) {

            const parts =
                key.split("-");

            const year =
                Number(parts[0]);

            const month =
                Number(parts[1]) - 1;


            const row =
                document.createElement("div");

            row.className =
                "monthly-row";


            const name =
                document.createElement("span");

            name.textContent =
                monthNames[month] +
                " " +
                year;


            const amount =
                document.createElement("strong");

            amount.textContent =
                money(totals[key] || 0);


            row.appendChild(name);

            row.appendChild(amount);

            details.appendChild(row);

        });


        monthlySpending.appendChild(details);

    }


    // =========================
    // START APP
    // =========================

    updateApp();

});