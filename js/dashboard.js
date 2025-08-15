class DashboardAPI {
    static async getFinancialOverview() {
        // Fetch summary from static mock backend
        const res = await fetch('/api/finance/summary');
        const data = await res.json();
        return {
            totalRevenue: data.taxableSales || 0,
            totalAR: 0, // Not available in static mock
            totalAP: 0, // Not available in static mock
            inventoryValuation: 0, // Not available in static mock
            payrollCost: data.payrollExpenses || 0,
            budgetVariance: 0 // Not available in static mock
        };
    }

    static async getTaxDeadlines() {
        // Fetch tax deadlines from backend
        const res = await fetch('/api/tax');
        const data = await res.json();
        // Map to expected format if needed
        return (data.taxableSales || []).map(tax => ({
            type: tax.order_status,
            dueDate: tax.order_date,
            amount: tax.total_amount,
            status: tax.payment_status
        }));
    }

    static async getBudgetSummary() {
        // Fetch budget summary from backend
        const res = await fetch('/api/budgeting');
        const data = await res.json();
        // Aggregate as needed
        let totalBudget = 0, spent = 0;
        (data.budget || []).forEach(b => {
            totalBudget += b.budget_amount || 0;
            spent += b.actual_amount || 0;
        });
        return {
            totalBudget,
            spent,
            remaining: totalBudget - spent,
            departments: [] // Fill if needed
        };
    }
    // Removed leftover code fragment
}

class DashboardManager {
    constructor() {
        this.initialize();
    }

    async initialize() {
        await Promise.all([
            this.loadFinancialOverview(),
            this.loadDepartmentSummaries(),
            this.loadOperationsOverview(),
            this.loadCriticalAlerts()
        ]);
    }

    async loadFinancialOverview() {
        try {
            const data = await DashboardAPI.getFinancialOverview();
            // Update Total Revenue
            this.updateMetricCard('total-income', {
                value: data.totalRevenue,
                trend: '+0.0%',
                subtitle: 'Total Revenue'
            });
            // Update Total AR
            this.updateMetricCard('total-ar', {
                value: data.totalAR,
                trend: '+0.0%',
                subtitle: 'Total Accounts Receivable'
            });
            // Update Total AP
            this.updateMetricCard('total-ap', {
                value: data.totalAP,
                trend: '+0.0%',
                subtitle: 'Total Accounts Payable'
            });
            // Update Inventory Valuation
            this.updateMetricCard('inventory-valuation', {
                value: data.inventoryValuation,
                trend: '+0.0%',
                subtitle: 'Inventory Valuation'
            });
            // Update Payroll Cost
            this.updateMetricCard('payroll-cost', {
                value: data.payrollCost,
                trend: '+0.0%',
                subtitle: 'Payroll Cost'
            });
            // Update Budget Variance
            this.updateMetricCard('budget-variance', {
                value: data.budgetVariance,
                trend: '+0.0%',
                subtitle: 'Budget Variance'
            });
        } catch (error) {
            console.error('Error loading financial overview:', error);
            NotificationSystem.show('Failed to load financial overview', 'error');
        }
    }

    async loadDepartmentSummaries() {
        try {
            const [glData, budgetData, taxData] = await Promise.all([
                DashboardAPI.getFromGL(),
                DashboardAPI.getBudgetSummary(),
                DashboardAPI.getTaxDeadlines()
            ]);

            // Update GL Summary
            document.getElementById('gl-summary').innerHTML = `
                <div class="metrics-grid">
                    <div class="metric">
                        <span class="metric-label">Total Assets</span>
                        <span class="metric-value">$${this.formatNumber(glData.assets)}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Total Liabilities</span>
                        <span class="metric-value">$${this.formatNumber(glData.liabilities)}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Equity</span>
                        <span class="metric-value">$${this.formatNumber(glData.equity)}</span>
                    </div>
                </div>
            `;

            // Update Budget Summary
            document.getElementById('budget-actual').innerHTML = `
                <div class="budget-progress">
                    <div class="progress-bar">
                        <div class="progress" style="width: ${(budgetData.spent / budgetData.totalBudget) * 100}%"></div>
                    </div>
                    <div class="budget-metrics">
                        <div class="metric">
                            <span class="metric-label">Total Budget</span>
                            <span class="metric-value">$${this.formatNumber(budgetData.totalBudget)}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">Spent</span>
                            <span class="metric-value">$${this.formatNumber(budgetData.spent)}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">Remaining</span>
                            <span class="metric-value">$${this.formatNumber(budgetData.remaining)}</span>
                        </div>
                    </div>
                </div>
            `;

            // Update Tax Summary
            document.getElementById('tax-summary').innerHTML = `
                <div class="tax-timeline">
                    ${taxData.map(tax => `
                        <div class="tax-item ${tax.status}">
                            <div class="tax-details">
                                <span class="tax-type">${tax.type}</span>
                                <span class="tax-amount">$${this.formatNumber(tax.amount)}</span>
                            </div>
                            <div class="tax-due-date">Due: ${this.formatDate(tax.dueDate)}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        } catch (error) {
            console.error('Error loading department summaries:', error);
            NotificationSystem.show('Failed to load department summaries', 'error');
        }
    }

    async loadOperationsOverview() {
        try {
            const [payrollData, stockData, apArData] = await Promise.all([
                DashboardAPI.getFromPayroll(),
                DashboardAPI.getFromInventory(),
                DashboardAPI.getFromAPAR()
            ]);

            // Update Payroll Status
            document.getElementById('payroll-summary').innerHTML = `
                <div class="metrics-grid">
                    <div class="metric">
                        <span class="metric-label">Next Payroll</span>
                        <span class="metric-value">$${this.formatNumber(payrollData.totalPayroll)}</span>
                        <span class="metric-date">${this.formatDate(payrollData.nextPayroll)}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Employees</span>
                        <span class="metric-value">${payrollData.employeeCount}</span>
                    </div>
                </div>
            `;

            // Update Stock Summary
            document.getElementById('stock-summary').innerHTML = `
                <div class="metrics-grid">
                    <div class="metric">
                        <span class="metric-label">Total Value</span>
                        <span class="metric-value">$${this.formatNumber(stockData.totalValue)}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Items</span>
                        <span class="metric-value">${stockData.itemCount}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Low Stock</span>
                        <span class="metric-value warning">${stockData.lowStockCount}</span>
                    </div>
                </div>
            `;

            // Update AP/AR Status
            document.getElementById('apar-summary').innerHTML = `
                <div class="metrics-grid">
                    <div class="metric">
                        <span class="metric-label">Receivables</span>
                        <span class="metric-value">$${this.formatNumber(apArData.receivables)}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Payables</span>
                        <span class="metric-value">$${this.formatNumber(apArData.payables)}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Next Due</span>
                        <span class="metric-value">$${this.formatNumber(apArData.nextDueAmount)}</span>
                        <span class="metric-date">${this.formatDate(apArData.nextDueDate)}</span>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Error loading operations overview:', error);
            NotificationSystem.show('Failed to load operations overview', 'error');
        }
    }

    async loadCriticalAlerts() {
        try {
            const [taxData, apArData, stockData] = await Promise.all([
                DashboardAPI.getTaxDeadlines(),
                DashboardAPI.getFromAPAR(),
                DashboardAPI.getFromInventory()
            ]);

            // Update Tax Deadlines
            document.getElementById('tax-deadlines').innerHTML = `
                <div class="alert-list">
                    ${taxData.map(tax => `
                        <div class="alert-item ${tax.status}">
                            <div class="alert-header">
                                <span class="alert-title">${tax.type}</span>
                                <span class="alert-amount">$${this.formatNumber(tax.amount)}</span>
                            </div>
                            <div class="alert-details">Due: ${this.formatDate(tax.dueDate)}</div>
                        </div>
                    `).join('')}
                </div>
            `;

            // Update Outstanding Payments
            document.getElementById('outstanding-payments').innerHTML = `
                <div class="alert-list">
                    <div class="alert-item ${apArData.overdueReceivables > 0 ? 'warning' : 'success'}">
                        <div class="alert-header">
                            <span class="alert-title">Overdue Receivables</span>
                            <span class="alert-amount">$${this.formatNumber(apArData.overdueReceivables)}</span>
                        </div>
                    </div>
                    <div class="alert-item ${apArData.overduePayables > 0 ? 'warning' : 'success'}">
                        <div class="alert-header">
                            <span class="alert-title">Overdue Payables</span>
                            <span class="alert-amount">$${this.formatNumber(apArData.overduePayables)}</span>
                        </div>
                    </div>
                </div>
            `;

            // Update Low Stock Alerts
            document.getElementById('low-stock-alerts').innerHTML = `
                <div class="alert-list">
                    <div class="alert-item ${stockData.lowStockCount > 0 ? 'warning' : 'success'}">
                        <div class="alert-header">
                            <span class="alert-title">Low Stock Items</span>
                            <span class="alert-count">${stockData.lowStockCount}</span>
                        </div>
                    </div>
                    <div class="alert-item ${stockData.reorderNeeded > 0 ? 'danger' : 'success'}">
                        <div class="alert-header">
                            <span class="alert-title">Reorder Required</span>
                            <span class="alert-count">${stockData.reorderNeeded}</span>
                        </div>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Error loading critical alerts:', error);
            NotificationSystem.show('Failed to load critical alerts', 'error');
        }
    }

    updateMetricCard(id, data) {
        const element = document.getElementById(id);
        if (!element) return;

        element.innerHTML = `
            <div class="metric-card">
                <div class="metric-value">$${this.formatNumber(data.value)}</div>
                <div class="metric-subtitle">${data.subtitle}</div>
                <div class="metric-trend ${data.trend.startsWith('+') ? 'positive' : 'negative'}">
                    <i class="fas fa-${data.trend.startsWith('+') ? 'arrow-up' : 'arrow-down'}"></i>
                    ${data.trend}
                </div>
            </div>
        `;
    }

    formatNumber(number) {
        return new Intl.NumberFormat('en-US').format(number);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
}

// Initialize the dashboard when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new DashboardManager();

});

document.addEventListener("DOMContentLoaded", function () {
    const pieCtx = document.getElementById('pieChart').getContext('2d');
    const barCtx = document.getElementById('barChart').getContext('2d');

    // Initial Data
    let pieData = [300, 150, 100];
    let barDataBudget = [120000, 90000, 50000];
    let barDataActual = [110000, 95000, 48000];
    const labels = ['Sales', 'Operations', 'HR'];

    // Pie Chart
    const pieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: ['Income', 'Expenses', 'Savings'],
            datasets: [{
                data: pieData,
                backgroundColor: [
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(255, 206, 86, 0.6)'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top' },
                title: { display: true, text: 'Financial Distribution' }
            }
        }
    });

    // Bar Chart
    const barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Budget',
                    data: barDataBudget,
                    backgroundColor: 'rgba(54, 162, 235, 0.6)'
                },
                {
                    label: 'Actual',
                    data: barDataActual,
                    backgroundColor: 'rgba(255, 99, 132, 0.6)'
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'top' },
                title: { display: true, text: 'Budget vs Actual' }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });



    // Update every 5 seconds
    setInterval(updateCharts, 5000);
});
