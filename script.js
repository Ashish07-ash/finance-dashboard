let transactions = JSON.parse(localStorage.getItem("data")) || [
    {date:"2026-04-01", category:"Food", amount:500, type:"expense"},
    {date:"2026-04-02", category:"Salary", amount:20000, type:"income"}
];

const roleSelect = document.getElementById("role");

roleSelect.addEventListener("change", () => {
    document.getElementById("addSection").style.display =
        roleSelect.value === "admin" ? "block" : "none";
});

function saveData() {
    localStorage.setItem("data", JSON.stringify(transactions));
}

function addTransaction() {
    let category = document.getElementById("category").value;
    let amount = document.getElementById("amount").value;
    let type = document.getElementById("type").value;

    if (!category || !amount) return alert("Fill all fields");

    transactions.push({
        date: new Date().toISOString().split("T")[0],
        category,
        amount: +amount,
        type
    });

    saveData();
    renderAll();
}

function deleteTransaction(i) {
    transactions.splice(i,1);
    saveData();
    renderAll();
}

function clearAll() {
    transactions = [];
    saveData();
    renderAll();
}

function renderTable() {
    let tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    transactions.forEach((t,i) => {
        tbody.innerHTML += `
        <tr>
            <td>${t.date}</td>
            <td>${t.category}</td>
            <td>₹${t.amount}</td>
            <td>${t.type}</td>
            <td><button class="delete-btn" onclick="deleteTransaction(${i})">Delete</button></td>
        </tr>`;
    });
}

function renderSummary() {
    let income=0, expense=0;
    transactions.forEach(t=>{
        t.type==="income"?income+=t.amount:expense+=t.amount;
    });

    document.getElementById("income").innerText="₹"+income;
    document.getElementById("expense").innerText="₹"+expense;
    document.getElementById("balance").innerText="₹"+(income-expense);
}

/* Charts */
let barChart, pieChart;

function renderCharts() {
    let income = transactions.filter(t=>t.type==="income").reduce((a,b)=>a+b.amount,0);
    let expense = transactions.filter(t=>t.type==="expense").reduce((a,b)=>a+b.amount,0);

    if(barChart) barChart.destroy();
    if(pieChart) pieChart.destroy();

    barChart = new Chart(document.getElementById("barChart"), {
        type:"bar",
        data:{
            labels:["Income","Expense"],
            datasets:[{data:[income,expense]}]
        }
    });

    let categoryMap={};
    transactions.forEach(t=>{
        if(t.type==="expense"){
            categoryMap[t.category]=(categoryMap[t.category]||0)+t.amount;
        }
    });

    pieChart = new Chart(document.getElementById("pieChart"), {
        type:"doughnut",
        data:{
            labels:Object.keys(categoryMap),
            datasets:[{data:Object.values(categoryMap)}]
        }
    });
}

/* Insights */
function renderInsights() {
    let map={};
    transactions.forEach(t=>{
        if(t.type==="expense"){
            map[t.category]=(map[t.category]||0)+t.amount;
        }
    });

    let top = Object.keys(map).reduce((a,b)=>map[a]>map[b]?a:b,"None");

    document.getElementById("insightText").innerText =
        "Top Spending Category: " + top;
}

/* Dark Mode */
function toggleDarkMode() {
    document.body.classList.toggle("dark");
}

/* Export CSV */
function exportCSV() {
    let csv = "Date,Category,Amount,Type\n";
    transactions.forEach(t=>{
        csv += `${t.date},${t.category},${t.amount},${t.type}\n`;
    });

    let blob = new Blob([csv], {type:"text/csv"});
    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "transactions.csv";
    link.click();
}

/* Search */
document.getElementById("search").addEventListener("input", function(){
    let val = this.value.toLowerCase();
    document.querySelectorAll("tbody tr").forEach(row=>{
        row.style.display = row.innerText.toLowerCase().includes(val) ? "" : "none";
    });
});

function renderAll(){
    renderTable();
    renderSummary();
    renderCharts();
    renderInsights();
}

renderAll();