// Dummy data for shop stats
const shopStats = {
    totalSales: 1200,
    totalItems: 85,
    agents: [
        { name: "Agent A" },
        { name: "Agent B" }
    ]
};

// Dummy data for KPIs
let kpiData = [
    { agent: "Agent A", month: "August", item: "Electronics", kpi: 40, actual: 35, weightage: "40%" },
    { agent: "Agent A", month: "August", item: "Clothing", kpi: 30, actual: 28, weightage: "30%" },
    { agent: "Agent B", month: "August", item: "Electronics", kpi: 20, actual: 22, weightage: "20%" },
    { agent: "Agent B", month: "August", item: "Accessories", kpi: 10, actual: 7, weightage: "10%" },
];

document.getElementById('totalSales').textContent = shopStats.totalSales;
document.getElementById('totalItems').textContent = shopStats.totalItems;
document.getElementById('agentCount').textContent = shopStats.agents.length;

// Prepare agent filter
function populateAgentFilter() {
    const filter = document.getElementById('agentFilter');
    const agents = [...new Set(kpiData.map(row => row.agent))];
    agents.forEach(agent => {
        const opt = document.createElement('option');
        opt.value = agent;
        opt.textContent = agent;
        filter.appendChild(opt);
    });
}
populateAgentFilter();

// KPI Table rendering and editing
function populateKpiTable(data) {
    const tbody = document.querySelector("#kpiTable tbody");
    tbody.innerHTML = '';
    data.forEach((row, idx) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${row.agent}</td>
            <td>${row.month}</td>
            <td>${row.item}</td>
            <td>
                <span class="kpi-val">${row.kpi}</span>
            </td>
            <td>
                <span class="actual-val">${row.actual}</span>
            </td>
            <td>${row.weightage}</td>
            <td>
                <button class="edit-btn" data-row="${idx}">Edit</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}
populateKpiTable(kpiData);

// Sorting columns
document.querySelectorAll("#kpiTable th").forEach((th, idx) => {
    if (idx === 6) return; // skip Edit column
    th.addEventListener('click', () => {
        const key = [
            'agent', 'month', 'item', 'kpi', 'actual', 'weightage'
        ][idx];
        kpiData.sort((a, b) => {
            if (typeof a[key] === 'number') {
                return a[key] - b[key];
            }
            // For weightage, strip % and compare as number
            if (key === 'weightage') {
                return parseInt(a[key]) - parseInt(b[key]);
            }
            return (a[key]+'').localeCompare(b[key]+'');
        });
        renderDashboard();
    });
});

// Edit KPI rows
document.querySelector("#kpiTable tbody").addEventListener('click', function(e) {
    if (e.target.classList.contains('edit-btn')) {
        const idx = parseInt(e.target.dataset.row);
        const tr = e.target.closest('tr');
        ['kpi', 'actual'].forEach((field, i) => {
            const td = tr.children[3 + i];
            const valSpan = td.querySelector('span');
            td.innerHTML = `<input type="number" class="kpi-edit" value="${kpiData[idx][field]}" min="0">`;
        });
        e.target.textContent = "Save";
        e.target.classList.add('save-btn');
    } else if (e.target.classList.contains('save-btn')) {
        const idx = parseInt(e.target.dataset.row);
        const tr = e.target.closest('tr');
        ['kpi', 'actual'].forEach((field, i) => {
            const td = tr.children[3 + i];
            const input = td.querySelector('input');
            kpiData[idx][field] = parseInt(input.value);
        });
        renderDashboard();
    }
});

// Agent filter
document.getElementById('agentFilter').addEventListener('change', function() {
    renderDashboard();
});

// Render dashboard (table + chart)
function renderDashboard() {
    let filtered = kpiData;
    const filterVal = document.getElementById('agentFilter').value;
    if (filterVal) {
        filtered = kpiData.filter(row => row.agent === filterVal);
    }
    populateKpiTable(filtered);
    updateChart(filtered);
}

// Chart.js: Agent KPI Overview
let kpiChart = null;
function updateChart(data) {
    const agentNames = [...new Set(data.map(row => row.agent))];
    const kpiTotals = agentNames.map(agent => 
        data.filter(row => row.agent === agent)
            .reduce((sum, row) => sum + row.actual, 0)
    );
    const ctx = document.getElementById('kpiChart').getContext('2d');
    if (kpiChart) {
        kpiChart.data.labels = agentNames;
        kpiChart.data.datasets[0].data = kpiTotals;
        kpiChart.update();
    } else {
        kpiChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: agentNames,
                datasets: [{
                    label: 'Total Actual KPI',
                    data: kpiTotals,
                    backgroundColor: ['#1976d2', '#64b5f6'],
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }
}

// Initial render
renderDashboard();