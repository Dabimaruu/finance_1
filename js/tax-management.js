class TaxManagementAPI {
    static async fetchTaxSummary() {
        const res = await fetch('/api/tax');
        const data = await res.json();
        const taxableSales = (data.taxableSales || []);
        const deductibleMaterial = (data.deductibleMaterial || []);
        const deductiblePayroll = (data.deductiblePayroll || []);
        const totalTaxableSales = taxableSales.reduce((sum, s) => sum + (s.total_amount || 0), 0);
        const totalDeductibleMaterial = deductibleMaterial.reduce((sum, d) => sum + (d.total_value || 0), 0);
        const totalDeductiblePayroll = deductiblePayroll.reduce((sum, p) => sum + (p.net_pay || 0), 0);
        const totalTaxLiability = data.totalTaxLiability || totalTaxableSales * 0.1;
        return {
            totalTaxableSales,
            totalDeductibleMaterial,
            totalDeductiblePayroll,
            totalTaxLiability,
            paidTaxes: data.paidTaxes || 0,
            remainingTaxes: data.remainingTaxes || totalTaxLiability,
            nextPaymentDue: data.nextPaymentDue,
            effectiveRate: data.effectiveRate,
            yearOverYearChange: data.yearOverYearChange,
            lastUpdated: data.lastUpdated,
            availableCredits: data.availableCredits || 0
        };
    }

    static async fetchTaxCalendar() {
        const res = await fetch('/api/tax');
        const data = await res.json();
        return (data.taxableSales || []).map(s => ({
            date: s.order_date,
            type: 'VAT',
            amount: s.total_amount * 0.1,
            status: s.payment_status
        }));
    }

    static async fetchTaxLiabilities() {
        const res = await fetch('/api/tax');
        const data = await res.json();
        return { total: data.totalTaxLiability || 0, remaining: data.remainingTaxes || 0 };
    }

    static async fetchTaxTransactions() {
        try {
            await new Promise(resolve => setTimeout(resolve, 500));
            return [
                {
                    date: "2025-08-10",
                    type: "Payment",
                    taxType: "VAT",
                    amount: 42000,
                    reference: "VAT-Q2-2025",
                    status: "Completed",
                    method: "Bank Transfer",
                    processedBy: "Jane Wilson"
                },
                {
                    date: "2025-07-31",
                    type: "Payment",
                    taxType: "Payroll Tax",
                    amount: 35000,
                    reference: "PT-JUL-2025",
                    status: "Completed",
                    method: "Direct Debit",
                    processedBy: "System"
                },
                {
                    date: "2025-07-15",
                    type: "Filing",
                    taxType: "Corporate Tax",
                    amount: 75000,
                    reference: "CT-Q2-2025",
                    status: "Approved",
                    method: "Online Filing",
                    processedBy: "Tax Department"
                }
            ];
        } catch (error) {
            console.error('Error fetching tax transactions:', error);
            throw new Error('Failed to fetch tax transactions');
        }
    }
}

class TaxManagementManager {
    constructor() {
        this.showLoadingStates();
        this.initialize();
    }

    showLoadingStates() {
        const sections = [
            'total-tax-liability',
            'effective-tax-rate',
            'next-filing',
            'tax-credits',
            'tax-deadlines',
            'filing-status',
            'tax-categories',
            'category-trends',
            'tax-transactions',
            'filing-history'
        ];
        
        sections.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.innerHTML = '<div class="loading-spinner"><i class="fas fa-circle-notch fa-spin"></i></div>';
            }
        });
    }

    async initialize() {
        await Promise.all([
            this.loadTaxOverview(),
            this.loadTaxCalendar(),
            this.loadTaxCategories(),
            this.loadTransactionsAndHistory()
        ]);
    }

    async loadTaxOverview() {
        try {
            const summaryData = await TaxManagementAPI.fetchTaxSummary();
            document.getElementById('total-tax-liability').innerHTML = `
                <div class="metric-value">$${summaryData.totalTaxLiability.toLocaleString()}</div>
                <div class="metric-subtext">
                    <span class="paid">Taxable Sales: $${summaryData.totalTaxableSales.toLocaleString()}</span>
                    <span class="separator">|</span>
                    <span class="remaining">Deductible Expenses: $${(summaryData.totalDeductibleMaterial + summaryData.totalDeductiblePayroll).toLocaleString()}</span>
                </div>
            `;

            const effectiveRate = summaryData.totalTaxableSales ? (summaryData.totalTaxLiability / summaryData.totalTaxableSales) * 100 : 0;
            document.getElementById('effective-tax-rate').innerHTML = `
                <div class="metric-value">${effectiveRate.toFixed(1)}%</div>
                <div class="metric-trend ${effectiveRate < 25 ? 'positive' : 'negative'}">${effectiveRate < 25 ? 'Below' : 'Above'} Average</div>
            `;

            document.getElementById('next-filing').innerHTML = `
                <div class="metric-value">${summaryData.nextPaymentDue || '-'}</div>
                <div class="metric-subtext">Next Payment Due</div>
            `;

            document.getElementById('tax-credits').innerHTML = `
                <div class="metric-value">$${(summaryData.availableCredits || 0).toLocaleString()}</div>
                <div class="metric-subtext">Available Credits</div>
            `;
        } catch (error) {
            console.error('Error loading tax overview:', error);
            NotificationSystem.show('Failed to load tax overview', 'error');
        }
    }

    async loadTaxCalendar() {
        try {
            const items = await TaxManagementAPI.fetchTaxCalendar();
            const deadlinesEl = document.getElementById('tax-deadlines');
            const filingStatusEl = document.getElementById('filing-status');
            deadlinesEl.innerHTML = `
                <div class="tax-calendar">
                    ${items.map(ev => `
                        <div class="tax-event ${ev.status}">
                            <div class="event-header">
                                <h3>${ev.type}</h3>
                                <span class="event-amount">$${ev.amount.toLocaleString()}</span>
                            </div>
                            <div class="event-details">
                                <span class="due-date">Due: ${new Date(ev.date).toLocaleDateString()}</span>
                                <span class="status-badge ${ev.status}">${ev.status}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;

            filingStatusEl.innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Type</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.slice(0, 5).map(ev => `
                            <tr>
                                <td>${new Date(ev.date).toLocaleDateString()}</td>
                                <td>${ev.type}</td>
                                <td>$${ev.amount.toLocaleString()}</td>
                                <td><span class="status-badge ${ev.status}">${ev.status}</span></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        } catch (error) {
            console.error('Error loading tax calendar:', error);
            NotificationSystem.show('Failed to load tax calendar', 'error');
        }
    }

    async loadTaxCategories() {
        try {
            const summaryData = await TaxManagementAPI.fetchTaxSummary();
            document.getElementById('tax-categories').innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Category</th>
                            <th>Value</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Taxable Sales</td>
                            <td>$${summaryData.totalTaxableSales.toLocaleString()}</td>
                        </tr>
                        <tr>
                            <td>Deductible Material Purchases</td>
                            <td>$${summaryData.totalDeductibleMaterial.toLocaleString()}</td>
                        </tr>
                        <tr>
                            <td>Deductible Payroll Expenses</td>
                            <td>$${summaryData.totalDeductiblePayroll.toLocaleString()}</td>
                        </tr>
                    </tbody>
                </table>
            `;
        } catch (error) {
            console.error('Error loading tax categories:', error);
            NotificationSystem.show('Failed to load tax categories', 'error');
        }
    }
    // ...existing code...
    async loadTransactionsAndHistory() {
        try {
            const transactions = await TaxManagementAPI.fetchTaxTransactions();
            
            document.getElementById('tax-transactions').innerHTML = `
                <div class="transaction-list">
                    ${transactions.map(tx => `
                        <div class="transaction-item">
                            <div class="transaction-icon">
                                <i class="fas fa-${tx.type.toLowerCase() === 'payment' ? 'arrow-up' : 'arrow-down'}"></i>
                            </div>
                            <div class="transaction-info">
                                <div class="transaction-header">
                                    <span class="transaction-type">${tx.taxType}</span>
                                    <span class="transaction-amount">$${tx.amount.toLocaleString()}</span>
                                </div>
                                <div class="transaction-details">
                                    <span class="transaction-date">${new Date(tx.date).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                    })}</span>
                                    <span class="transaction-ref">${tx.reference}</span>
                                </div>
                            </div>
                            <div class="transaction-status">
                                <span class="status-badge">Completed</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;

            document.getElementById('filing-history').innerHTML = `
                <div class="history-list">
                    <table class="data-table compact">
                        <thead>
                            <tr>
                                <th>Period</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Amount</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${transactions.map((tx, index) => `
                                <tr>
                                    <td>Q${Math.floor(index/3) + 1} 2025</td>
                                    <td>${tx.taxType}</td>
                                    <td><span class="status-badge completed">Filed</span></td>
                                    <td>$${tx.amount.toLocaleString()}</td>
                                    <td>
                                        <button class="icon-btn" title="View Filing">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                        <button class="icon-btn" title="Download PDF">
                                            <i class="fas fa-download"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        } catch (error) {
            console.error('Error loading transactions and history:', error);
            NotificationSystem.show('Failed to load transactions and history', 'error');
        }
    }
}

// Add some specific styles for tax management
const styles = `
    .tax-calendar {
        display: grid;
        gap: 16px;
    }

    .tax-event {
        background: var(--card-bg);
        border-radius: calc(var(--border-radius) - 4px);
        padding: 16px;
        border: 1px solid rgba(255, 255, 255, 0.2);
    }

    .tax-event.urgent {
        border-left: 4px solid var(--danger-color);
    }

    .tax-event.upcoming {
        border-left: 4px solid var(--warning-color);
    }

    .event-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
    }

    .event-header h3 {
        margin: 0;
        font-size: 1.1rem;
        color: var(--text-color);
    }

    .event-amount {
        font-weight: 600;
        color: var(--primary-color);
    }

    .event-details {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.9rem;
    }

    .due-date {
        color: var(--text-color);
        opacity: 0.8;
    }

    .status-badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: 500;
    }

    .status-badge.urgent {
        background-color: var(--danger-color);
        color: white;
    }

    .status-badge.upcoming {
        background-color: var(--warning-color);
        color: var(--text-color);
    }
`;

// Add styles to the document
const styleSheet = document.createElement("style");
styleSheet.textContent = styles;
document.head.appendChild(styleSheet);

// Initialize tax management when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.taxManager = new TaxManagementManager();
});
