class BudgetingAPI {
    static async fetchBudgetOverview() {
        const res = await fetch('/api/budgeting');
        const data = await res.json();
        // Aggregate as needed
        let totalBudget = 0, allocated = 0;
        (data.budget || []).forEach(b => {
            totalBudget += b.budget_amount || 0;
            allocated += b.actual_amount || 0;
        });
        return {
            totalBudget,
            allocated,
            remaining: totalBudget - allocated,
            fiscalYear: new Date().getFullYear()
        };
    }

    static async fetchDepartmentBudgets() {
        const res = await fetch('/api/budgeting');
        const data = await res.json();
        return (data.budget || []).map(b => ({
            department: b.department,
            budget: b.budget_amount || 0,
            spent: b.actual_amount || 0,
            remaining: (b.budget_amount || 0) - (b.actual_amount || 0)
        }));
    }

    static async fetchBudgetActual() {
        const res = await fetch('/api/budgeting');
        const data = await res.json();
        // Expecting data.budgetActual from backend: { revenue: {actual, budget}, expenses: {actual, budget}, profit: {actual, budget} }
        return data.budgetActual || {
            revenue: { actual: 0, budget: 0 },
            expenses: { actual: 0, budget: 0 },
            profit: { actual: 0, budget: 0 }
        };
    }

    static async fetchBudgetActivities() {
        const res = await fetch('/api/budgeting');
        const data = await res.json();
        // Expecting data.expenseLogs from backend: [{date, department, type, description, amount}]
        return data.expenseLogs || [];
    }
}

class BudgetingManager {
    constructor() {
        this.showLoadingStates();
        this.initialize();
    }

    showLoadingStates() {
        const sections = [
            'budget-overview',
            'department-budgets',
            'budget-actual',
            'budget-activities'
        ];
        
        sections.forEach(id => {
            const element = document.getElementById(id);
            element.innerHTML = '<div class="loading"></div>';
        });
    }

    async initialize() {
        await Promise.all([
            this.updateBudgetOverview(),
            this.updateDepartmentBudgets(),
            this.updateBudgetActual(),
            this.updateBudgetActivities()
        ]);
    }

    async updateBudgetOverview() {
        try {
            const data = await BudgetingAPI.fetchBudgetOverview();
            const overviewDiv = document.getElementById('budget-overview');
            
            overviewDiv.innerHTML = `
                <div class="financial-metrics">
                    <div class="metric">
                        <h3>Total Budget ${data.fiscalYear}</h3>
                        <p>$${data.totalBudget.toLocaleString()}</p>
                    </div>
                    <div class="metric">
                        <h3>Allocated</h3>
                        <p class="warning">$${data.allocated.toLocaleString()}</p>
                    </div>
                    <div class="metric">
                        <h3>Remaining</h3>
                        <p class="positive">$${data.remaining.toLocaleString()}</p>
                    </div>
                </div>
                <div class="budget-progress">
                    <div class="progress-bar">
                        <div class="progress" style="width: ${(data.totalBudget ? (data.allocated/data.totalBudget * 100) : 0)}%"></div>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Error updating budget overview:', error);
        }
    }

    async updateDepartmentBudgets() {
        try {
            const departments = await BudgetingAPI.fetchDepartmentBudgets();
            const budgetsDiv = document.getElementById('department-budgets');
            
            budgetsDiv.innerHTML = `
                <div class="department-budgets">
                    ${departments.map(dept => `
                        <div class="department-budget-card">
                            <div class="dept-header">
                                <h3>${dept.department}</h3>
                                <span class="remaining ${dept.remaining < dept.budget * 0.1 ? 'warning' : 'positive'}">
                                    $${dept.remaining.toLocaleString()} remaining
                                </span>
                            </div>
                            <div class="budget-progress">
                                <div class="progress-bar">
                                    <div class="progress" style="width: ${(dept.budget ? (dept.spent/dept.budget * 100) : 0)}%"></div>
                                </div>
                            </div>
                            <div class="dept-details">
                                <span>Budget: $${dept.budget.toLocaleString()}</span>
                                <span>Spent: $${dept.spent.toLocaleString()}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } catch (error) {
            console.error('Error updating department budgets:', error);
        }
    }

    async updateBudgetActual() {
        try {
            const data = await BudgetingAPI.fetchBudgetActual();
            const actualDiv = document.getElementById('budget-actual');
            actualDiv.innerHTML = `
                <div class="budget-vs-actual">
                    <div class="financial-metrics">
                        <div class="metric">
                            <h3>Revenue vs Budget</h3>
                            <p class="${data.revenue.actual >= data.revenue.budget ? 'positive' : 'negative'}">
                                $${data.revenue.actual.toLocaleString()} / $${data.revenue.budget.toLocaleString()}
                            </p>
                        </div>
                        <div class="metric">
                            <h3>Expenses vs Budget</h3>
                            <p class="${data.expenses.actual <= data.expenses.budget ? 'positive' : 'negative'}">
                                $${data.expenses.actual.toLocaleString()} / $${data.expenses.budget.toLocaleString()}
                            </p>
                        </div>
                        <div class="metric">
                            <h3>Profit vs Target</h3>
                            <p class="${data.profit.actual >= data.profit.budget ? 'positive' : 'negative'}">
                                $${data.profit.actual.toLocaleString()} / $${data.profit.budget.toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Error updating budget vs actual:', error);
        }
    }

    async updateBudgetActivities() {
        try {
            const activities = await BudgetingAPI.fetchBudgetActivities();
            const activitiesDiv = document.getElementById('budget-activities');
            activitiesDiv.innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Department</th>
                            <th>Type</th>
                            <th>Description</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${activities.map(activity => `
                            <tr>
                                <td>${new Date(activity.date).toLocaleDateString()}</td>
                                <td>${activity.department}</td>
                                <td>${activity.type}</td>
                                <td>${activity.description}</td>
                                <td>$${activity.amount.toLocaleString()}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        } catch (error) {
            console.error('Error updating budget activities:', error);
        }
    }
}

// Add some specific styles for budgeting
const styles = `
    .budget-progress {
        margin: 16px 0;
    }

    .progress-bar {
        background: rgba(0, 0, 0, 0.1);
        border-radius: 10px;
        height: 8px;
        overflow: hidden;
    }

    .progress {
        background: var(--primary-color);
        height: 100%;
        transition: width 0.3s ease;
    }

    .department-budgets {
        display: grid;
        gap: 16px;
    }

    .department-budget-card {
        background: var(--card-bg);
        border-radius: calc(var(--border-radius) - 4px);
        padding: 16px;
        border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .dept-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
    }

    .dept-header h3 {
        margin: 0;
        font-size: 1.1rem;
        color: var(--text-color);
    }

    .remaining {
        font-size: 0.9rem;
        font-weight: 500;
    }

    .dept-details {
        display: flex;
        justify-content: space-between;
        margin-top: 8px;
        font-size: 0.9rem;
        color: var(--text-color);
        opacity: 0.8;
    }

    .budget-vs-actual {
        padding: 16px 0;
    }
`;

// Add styles to the document
const styleSheet = document.createElement("style");
styleSheet.textContent = styles;
document.head.appendChild(styleSheet);

// Initialize budgeting when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.budgetManager = new BudgetingManager();
});
