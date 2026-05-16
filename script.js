// ============================================
// BUCKS2BAR - Income & Expense Tracker
// ============================================

// Data Model
const months = [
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
  "December",
];

let monthlyData = {};

// Initialize monthly data structure
function initializeData() {
  months.forEach((month) => {
    monthlyData[month] = {
      income: 0,
      expense: 0,
    };
  });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Validate and update month data
function updateMonthData(month, income, expense) {
  const incomeNum = parseFloat(income) || 0;
  const expenseNum = parseFloat(expense) || 0;

  // Validation: non-negative values only
  if (incomeNum < 0 || expenseNum < 0) {
    alert("❌ Please enter non-negative values only.");
    return false;
  }

  monthlyData[month].income = incomeNum;
  monthlyData[month].expense = expenseNum;

  updateSummaryStatistics();
  renderChart();
  return true;
}

// Calculate total income across all months
function getTotalIncome() {
  return Object.values(monthlyData).reduce(
    (sum, month) => sum + month.income,
    0,
  );
}

// Calculate total expense across all months
function getTotalExpense() {
  return Object.values(monthlyData).reduce(
    (sum, month) => sum + month.expense,
    0,
  );
}

// Calculate net income (income - expense)
function getTotalNetIncome() {
  return getTotalIncome() - getTotalExpense();
}

// Calculate average monthly income
function getAverageIncome() {
  return getTotalIncome() / months.length;
}

// Calculate average monthly expense
function getAverageExpense() {
  return getTotalExpense() / months.length;
}

// Format number as USD currency
function formatUSD(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

// Validate username
function validateUsername(username) {
  const requirements = {
    length: username.length >= 5,
    uppercase: /[A-Z]/.test(username),
    number: /[0-9]/.test(username),
    special: /[!@#$%^&*\-_]/.test(username),
  };

  const isValid =
    requirements.length &&
    requirements.uppercase &&
    requirements.number &&
    requirements.special;

  return { isValid, requirements };
}

// Handle username submission
function handleUsernameSubmit() {
  const usernameInput = document.getElementById("username-input");
  const errorDiv = document.getElementById("username-error");
  const username = usernameInput.value.trim();

  if (!username) {
    errorDiv.classList.remove("d-none");
    errorDiv.classList.remove("text-success");
    errorDiv.classList.add("text-danger");
    errorDiv.textContent = "❌ Please enter a username";
    return;
  }

  const { isValid, requirements } = validateUsername(username);

  if (!isValid) {
    let errors = [];
    if (!requirements.length) errors.push("at least 5 characters");
    if (!requirements.uppercase) errors.push("1 uppercase letter");
    if (!requirements.number) errors.push("1 number");
    if (!requirements.special) errors.push("1 special character (!@#$%^&*-_)");

    errorDiv.classList.remove("d-none");
    errorDiv.classList.remove("text-success");
    errorDiv.classList.add("text-danger");
    errorDiv.textContent = `❌ Username must contain: ${errors.join(", ")}`;
    return;
  }

  // Success - Display message in UI
  errorDiv.classList.remove("d-none", "text-danger");
  errorDiv.classList.add("text-success");
  errorDiv.innerHTML = `✅ Username "<strong>${username}</strong>" accepted successfully!`;

  // Clear input after short delay to show success message
  setTimeout(() => {
    usernameInput.value = "";
    errorDiv.classList.add("d-none");
  }, 2000);
}

// Reset all data
function resetData() {
  if (
    confirm(
      "⚠️ Are you sure you want to reset all data? This cannot be undone.",
    )
  ) {
    initializeData();
    resetInputs();
    updateSummaryStatistics();
    renderChart();
  }
}

// Reset all input fields
function resetInputs() {
  months.forEach((month) => {
    const incomeInput = document.getElementById(`income-${month}`);
    const expenseInput = document.getElementById(`expense-${month}`);
    if (incomeInput) incomeInput.value = "";
    if (expenseInput) expenseInput.value = "";
  });
}

// ============================================
// UI RENDERING
// ============================================

// Dynamically generate month input rows
function renderMonthInputs() {
  const container = document.getElementById("month-inputs-container");
  container.innerHTML = "";

  months.forEach((month, index) => {
    const row = document.createElement("div");
    row.className = "month-input-row";
    row.innerHTML = `
            <div class="row align-items-center">
                <div class="col-md-2">
                    <strong>${month}</strong>
                </div>
                <div class="col-md-5">
                    <label for="income-${month}" class="form-label">Income</label>
                    <div class="input-group">
                        <span class="input-group-text">$</span>
                        <input type="number" class="form-control" id="income-${month}" 
                               min="0" step="0.01" placeholder="0.00" value="0">
                    </div>
                </div>
                <div class="col-md-5">
                    <label for="expense-${month}" class="form-label">Expense</label>
                    <div class="input-group">
                        <span class="input-group-text">$</span>
                        <input type="number" class="form-control" id="expense-${month}" 
                               min="0" step="0.01" placeholder="0.00" value="0">
                    </div>
                </div>
            </div>
        `;
    container.appendChild(row);

    // Attach event listeners
    const incomeInput = document.getElementById(`income-${month}`);
    const expenseInput = document.getElementById(`expense-${month}`);

    incomeInput.addEventListener("change", () => {
      updateMonthData(month, incomeInput.value, expenseInput.value);
    });

    expenseInput.addEventListener("change", () => {
      updateMonthData(month, incomeInput.value, expenseInput.value);
    });
  });
}

// Update summary statistics display
function updateSummaryStatistics() {
  document.getElementById("total-income").textContent =
    formatUSD(getTotalIncome());
  document.getElementById("total-expense").textContent =
    formatUSD(getTotalExpense());
  document.getElementById("total-net").textContent =
    formatUSD(getTotalNetIncome());
  document.getElementById("avg-income").textContent =
    formatUSD(getAverageIncome());
  document.getElementById("avg-expense").textContent =
    formatUSD(getAverageExpense());
}

// ============================================
// CHART RENDERING
// ============================================

let chartInstance = null;

function renderChart() {
  const ctx = document.getElementById("income-expense-chart");
  if (!ctx) return;

  const incomeData = months.map((month) => monthlyData[month].income);
  const expenseData = months.map((month) => monthlyData[month].expense);
  const monthLabels = months.map((m) => m.substring(0, 3)); // Jan, Feb, etc.

  if (chartInstance) {
    // Update existing chart
    chartInstance.data.datasets[0].data = incomeData;
    chartInstance.data.datasets[1].data = expenseData;
    chartInstance.update();
  } else {
    // Create new chart
    chartInstance = new Chart(ctx, {
      type: "bar",
      data: {
        labels: monthLabels,
        datasets: [
          {
            label: "Income",
            data: incomeData,
            backgroundColor: "#28a745",
            borderColor: "#1e7e34",
            borderWidth: 1.5,
            borderRadius: 4,
          },
          {
            label: "Expenses",
            data: expenseData,
            backgroundColor: "#dc3545",
            borderColor: "#bd2130",
            borderWidth: 1.5,
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: {
              usePointStyle: true,
              padding: 15,
              font: {
                size: 12,
                weight: "bold",
              },
            },
          },
          tooltip: {
            callbacks: {
              label: function (context) {
                return (
                  context.dataset.label + ": " + formatUSD(context.parsed.y)
                );
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function (value) {
                return "$" + value.toFixed(0);
              },
            },
            title: {
              display: true,
              text: "Amount (USD)",
            },
          },
          x: {
            title: {
              display: true,
              text: "Month",
            },
          },
        },
      },
    });
  }
}

// ============================================
// DOWNLOAD CHART FUNCTIONALITY
// ============================================

function downloadChart() {
  if (!chartInstance) {
    alert("Chart is not yet rendered. Please switch to the Chart tab first.");
    return;
  }

  // Get the chart image as a base64 string
  const imageUrl = chartInstance.toBase64Image();

  // Create a temporary link element
  const link = document.createElement("a");
  link.href = imageUrl;
  link.download = "income-expense-chart.png";

  // Trigger the download
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ============================================
// EXPORT FUNCTIONALITY
// ============================================

function exportCSV() {
  let csv = "Month,Income (USD),Expense (USD),Net Income (USD)\n";

  months.forEach((month) => {
    const income = monthlyData[month].income;
    const expense = monthlyData[month].expense;
    const net = income - expense;
    csv += `${month},${income.toFixed(2)},${expense.toFixed(2)},${net.toFixed(2)}\n`;
  });

  // Add summary row
  csv += "\n";
  csv += `TOTAL,${getTotalIncome().toFixed(2)},${getTotalExpense().toFixed(2)},${getTotalNetIncome().toFixed(2)}\n`;

  // Create blob and download
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);

  const timestamp = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  link.setAttribute("href", url);
  link.setAttribute("download", `Bucks2Bar_${timestamp}.csv`);
  link.style.visibility = "hidden";

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ============================================
// EVENT LISTENERS
// ============================================

document.addEventListener("DOMContentLoaded", () => {
  // Initialize
  initializeData();
  renderMonthInputs();
  updateSummaryStatistics();

  // Username form submission
  const usernameForm = document.getElementById("username-form");
  if (usernameForm) {
    usernameForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleUsernameSubmit();
    });
  }

  // Event listeners for buttons
  const exportBtn = document.getElementById("export-btn");
  const resetBtn = document.getElementById("reset-btn");
  const downloadChartBtn = document.getElementById("download-chart-btn");
  const chartTab = document.getElementById("chart-tab");

  if (exportBtn) {
    exportBtn.addEventListener("click", exportCSV);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", resetData);
  }

  if (downloadChartBtn) {
    downloadChartBtn.addEventListener("click", downloadChart);
  }

  // Render chart when chart tab is clicked
  if (chartTab) {
    chartTab.addEventListener("click", () => {
      setTimeout(() => {
        renderChart();
      }, 100); // Small delay to ensure tab is visible
    });
  }

  // Initial chart render
  renderChart();
});
