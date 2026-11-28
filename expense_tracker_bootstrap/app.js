const expenseForm = document.getElementById("expense-form");
const amountInput = document.getElementById("amount");
const descriptionInput = document.getElementById("description");
const categoryInput = document.getElementById("category");
const expenseList = document.getElementById("expense-list");
const totalExpenses = document.getElementById("total-expenses");
const expenseCount = document.getElementById("expense-count");
const submitButton = document.getElementById("submit-button");
const cancelEditButton = document.getElementById("cancel-edit");
const message = document.getElementById("message");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let editingId = null;

function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function showMessage(text) {
  message.textContent = text;
  message.classList.remove("d-none");
  setTimeout(() => message.classList.add("d-none"), 2500);
}

function updateSummary() {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  totalExpenses.textContent = `₹${total.toFixed(2)}`;
  expenseCount.textContent = `${expenses.length} expense${expenses.length === 1 ? "" : "s"}`;
}

function renderExpenses() {
  expenseList.innerHTML = "";

  if (expenses.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "list-group-item text-secondary";
    emptyItem.textContent = "No expenses added yet.";
    expenseList.appendChild(emptyItem);
  }

  expenses.forEach((expense) => {
    const item = document.createElement("li");
    item.className = "list-group-item";

    const text = document.createElement("span");
    text.className = "expense-text";
    text.textContent = `${expense.amount} - ${expense.category} - ${expense.description}`;

    const actions = document.createElement("div");
    actions.className = "expense-actions";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn btn-sm btn-outline-danger";
    deleteButton.textContent = "Delete Expense";
    deleteButton.addEventListener("click", () => deleteExpense(expense.id));

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn btn-sm btn-outline-primary";
    editButton.textContent = "Edit Expense";
    editButton.addEventListener("click", () => editExpense(expense.id));

    actions.append(deleteButton, editButton);
    item.append(text, actions);
    expenseList.appendChild(item);
  });

  updateSummary();
}

expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const amount = Number(amountInput.value);
  const description = descriptionInput.value.trim();
  const category = categoryInput.value;

  if (!Number.isFinite(amount) || amount <= 0 || !description || !category) {
    showMessage("Please enter a valid amount, description and category.");
    return;
  }

  if (editingId !== null) {
    expenses = expenses.map((expense) =>
      expense.id === editingId ? { ...expense, amount, description, category } : expense
    );
    showMessage("Expense updated successfully.");
  } else {
    expenses.push({ id: Date.now(), amount, description, category });
    showMessage("Expense added successfully.");
  }

  saveExpenses();
  renderExpenses();
  resetForm();
});

function deleteExpense(id) {
  expenses = expenses.filter((expense) => expense.id !== id);
  saveExpenses();
  renderExpenses();
  if (editingId === id) resetForm();
  showMessage("Expense deleted.");
}

function editExpense(id) {
  const expense = expenses.find((item) => item.id === id);
  if (!expense) return;

  editingId = id;
  amountInput.value = expense.amount;
  descriptionInput.value = expense.description;
  categoryInput.value = expense.category;
  submitButton.textContent = "Update Expense";
  cancelEditButton.classList.remove("d-none");
  amountInput.focus();
}

function resetForm() {
  expenseForm.reset();
  editingId = null;
  submitButton.textContent = "Add Expense";
  cancelEditButton.classList.add("d-none");
}

cancelEditButton.addEventListener("click", resetForm);

// Load saved expenses when the page opens, as demonstrated in the instructor's video.
renderExpenses();
