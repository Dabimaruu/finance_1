class StockMovementAPI {
    // Fetch all shipments from material_shipments and order_shipments
    static async fetchAllShipments() {
        const res = await fetch('/api/stock-movement');
        const data = await res.json();
        return [
            ...(data.materialShipments || []),
            ...(data.orderShipments || [])
        ];
    }

    // Fetch COGS updates directly from backend response
    static async fetchCOGSUpdates() {
        const res = await fetch('/api/stock-movement');
        const data = await res.json();
        return data.cogsUpdates || [];
    }
    static async getSummary() {
        const res = await fetch('/api/stock-movement');
        const data = await res.json();
        return {
            totalItems: (data.materialShipments?.length || 0) + (data.orderShipments?.length || 0),
            totalValue: (data.cogsUpdates || []).reduce((s, c) => s + (c.cogs || 0), 0),
            movementsToday: (data.materialShipments || []).concat(data.orderShipments || []).filter(m => m.date === new Date().toISOString().split('T')[0]).length,
            valueChange: '+0.0%'
        };
    }

    static async getWarehouseStatus() {
        // Static placeholder
        return { used: 300, capacity: 1000, efficiency: '30%', locations: 5 };
    }

    static async getMovementLog() {
        const res = await fetch('/api/stock-movement');
        const data = await res.json();
        return [...(data.materialShipments || []), ...(data.orderShipments || [])].map(m => ({
            ...m,
            category: m.type,
            location: 'Main'
        }));
    }

    static async getStockCategories() {
        // Static placeholder categories
        return [
            { name: 'Raw Materials', items: 120, value: 24000, trend: '+1.2%' },
            { name: 'Finished Goods', items: 80, value: 36000, trend: '-0.5%' }
        ];
    }

    static async getLowStockAlerts() {
        // Static placeholder
        return [
            { item: 'Widget A', category: 'Finished Goods', currentStock: 12, minimumRequired: 20, status: 'warning' }
        ];
    }

    static async getValueByCategory() {
        // Static placeholder
        return [
            { category: 'Raw Materials', value: 24000, percentage: 40 },
            { category: 'Finished Goods', value: 36000, percentage: 60 }
        ];
    }

    static async getValueDistribution() {
        // Static placeholder
        return [
            { type: 'Raw Materials', value: 24000, percentage: 144 },
            { type: 'Finished Goods', value: 36000, percentage: 216 }
        ];
    }
}

class StockMovementManager {
    async loadAllShipments() {
        try {
            const shipments = await StockMovementAPI.fetchAllShipments();
            const el = document.getElementById('all-shipments');
            if (!el) return;
            if (!shipments.length) {
                el.innerHTML = '<div class="empty">No shipments found.</div>';
                return;
            }
            el.innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Shipment ID</th>
                            <th>Type</th>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${shipments.map(s => `
                            <tr>
                                <td>${s.id}</td>
                                <td>${s.type}</td>
                                <td>${s.product}</td>
                                <td>${s.quantity}</td>
                                <td>${s.date ? new Date(s.date).toLocaleDateString() : '-'}</td>
                                <td>${s.status || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        } catch (error) {
            console.error('Error loading all shipments:', error);
        }
    }

    async loadCOGSUpdates() {
        try {
            const cogsUpdates = await StockMovementAPI.fetchCOGSUpdates();
            const el = document.getElementById('cogs-updates');
            if (!el) return;
            if (!cogsUpdates.length) {
                el.innerHTML = '<div class="empty">No COGS updates found.</div>';
                return;
            }
            el.innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Product</th>
                            <th>Shipped Qty</th>
                            <th>COGS</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${cogsUpdates.map(u => `
                            <tr>
                                <td>${u.order_id}</td>
                                <td>${u.product}</td>
                                <td>${u.shipped_qty}</td>
                                <td>$${u.cogs ? u.cogs.toLocaleString() : '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        } catch (error) {
            console.error('Error loading COGS updates:', error);
        }
    }
    constructor() {
        this.initializeEventListeners();
        this.loadAllData();
    }

    initializeEventListeners() {
        document.querySelector('.card-actions .primary').addEventListener('click', () => {
            NotificationSystem.show('New movement form opened', 'info');
        });

        document.querySelector('.action-btn').addEventListener('click', () => {
            NotificationSystem.show('Filters applied', 'info');
        });
    }

    async loadAllData() {
        await Promise.all([
            this.loadStockSummary(),
            this.loadWarehouseStatus(),
            this.loadMovementLog(),
            this.loadStockCategories(),
            this.loadLowStockAlerts(),
            this.loadValueByCategory(),
            this.loadValueDistribution(),
            this.loadAllShipments(),
            this.loadCOGSUpdates()
        ]);
    }

    async loadStockSummary() {
        try {
            const data = await StockMovementAPI.getSummary();
            document.getElementById('stock-summary').innerHTML = `
                <div class="metrics-grid">
                    <div class="metric">
                        <span class="metric-label">Total Items</span>
                        <span class="metric-value">${this.formatNumber(data.totalItems)}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Total Value</span>
                        <span class="metric-value">$${this.formatNumber(data.totalValue)}</span>
                        <span class="metric-trend ${data.valueChange.startsWith('+') ? 'positive' : 'negative'}">
                            ${data.valueChange}
                        </span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Today's Movements</span>
                        <span class="metric-value">${data.movementsToday}</span>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Error loading stock summary:', error);
            NotificationSystem.show('Failed to load stock summary', 'error');
        }
    }

    async loadWarehouseStatus() {
        try {
            const data = await StockMovementAPI.getWarehouseStatus();
            document.getElementById('warehouse-status').innerHTML = `
                <div class="warehouse-metrics">
                    <div class="capacity-meter">
                        <div class="meter-fill" style="width: ${(data.used / data.capacity) * 100}%"></div>
                        <div class="meter-label">
                            ${data.used} / ${data.capacity} items (${data.efficiency} utilized)
                        </div>
                    </div>
                    <div class="warehouse-details">
                        <div class="detail-item">
                            <span class="label">Locations:</span>
                            <span class="value">${data.locations}</span>
                        </div>
                        <div class="detail-item">
                            <span class="label">Efficiency:</span>
                            <span class="value">${data.efficiency}</span>
                        </div>
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Error loading warehouse status:', error);
            NotificationSystem.show('Failed to load warehouse status', 'error');
        }
    }

    async loadMovementLog() {
        try {
            const movements = await StockMovementAPI.getMovementLog();
            document.getElementById('movement-log').innerHTML = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Date</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Category</th>
                            <th>Location</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${movements.map(mov => `
                            <tr>
                                <td>${mov.id}</td>
                                <td>${this.formatDate(mov.date)}</td>
                                <td><span class="movement-type ${mov.type}">${mov.type}</span></td>
                                <td>${mov.quantity}</td>
                                <td>${mov.category}</td>
                                <td>${mov.location}</td>
                                <td><span class="status-badge ${mov.status}">${mov.status}</span></td>
                                <td>
                                    <button class="icon-btn" title="View Details">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                    <button class="icon-btn" title="Print Label">
                                        <i class="fas fa-print"></i>
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        } catch (error) {
            console.error('Error loading movement log:', error);
            NotificationSystem.show('Failed to load movement log', 'error');
        }
    }

    async loadStockCategories() {
        try {
            const categories = await StockMovementAPI.getStockCategories();
            document.getElementById('stock-categories').innerHTML = `
                <div class="category-list">
                    ${categories.map(cat => `
                        <div class="category-item">
                            <div class="category-header">
                                <span class="category-name">${cat.name}</span>
                                <span class="category-trend ${cat.trend.startsWith('+') ? 'positive' : 'negative'}">
                                    ${cat.trend}
                                </span>
                            </div>
                            <div class="category-metrics">
                                <div class="metric">
                                    <span class="label">Items:</span>
                                    <span class="value">${this.formatNumber(cat.items)}</span>
                                </div>
                                <div class="metric">
                                    <span class="label">Value:</span>
                                    <span class="value">$${this.formatNumber(cat.value)}</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } catch (error) {
            console.error('Error loading stock categories:', error);
            NotificationSystem.show('Failed to load stock categories', 'error');
        }
    }

    async loadLowStockAlerts() {
        try {
            const alerts = await StockMovementAPI.getLowStockAlerts();
            document.getElementById('low-stock-alerts').innerHTML = `
                <div class="alert-list">
                    ${alerts.map(alert => `
                        <div class="alert-item ${alert.status}">
                            <div class="alert-header">
                                <span class="alert-title">${alert.item}</span>
                                <span class="alert-category">${alert.category}</span>
                            </div>
                            <div class="alert-metrics">
                                <div class="stock-level">
                                    <span class="current">${alert.currentStock}</span>
                                    <span class="separator">/</span>
                                    <span class="required">${alert.minimumRequired}</span>
                                </div>
                                <button class="action-btn small">Reorder</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } catch (error) {
            console.error('Error loading low stock alerts:', error);
            NotificationSystem.show('Failed to load low stock alerts', 'error');
        }
    }

    async loadValueByCategory() {
        try {
            const data = await StockMovementAPI.getValueByCategory();
            document.getElementById('value-by-category').innerHTML = `
                <div class="value-chart">
                    ${data.map(category => `
                        <div class="value-bar">
                            <div class="bar-label">${category.category}</div>
                            <div class="bar-container">
                                <div class="bar-fill" style="width: ${category.percentage}%">
                                    $${this.formatNumber(category.value)}
                                </div>
                            </div>
                            <div class="bar-percentage">${category.percentage}%</div>
                        </div>
                    `).join('')}
                </div>
            `;
        } catch (error) {
            console.error('Error loading value by category:', error);
            NotificationSystem.show('Failed to load value by category', 'error');
        }
    }

    async loadValueDistribution() {
        try {
            const data = await StockMovementAPI.getValueDistribution();
            document.getElementById('value-distribution').innerHTML = `
                <div class="distribution-chart">
                    <div class="pie-chart">
                        ${data.map((segment, index) => `
                            <div class="pie-segment" style="
                                --percentage: ${segment.percentage};
                                --rotation: ${data.slice(0, index).reduce((acc, curr) => acc + curr.percentage, 0)}deg;
                            "></div>
                        `).join('')}
                    </div>
                    <div class="distribution-legend">
                        ${data.map(segment => `
                            <div class="legend-item">
                                <span class="legend-color" style="background-color: var(--color-${segment.type.toLowerCase().replace(' ', '-')})"></span>
                                <span class="legend-label">${segment.type}</span>
                                <span class="legend-value">$${this.formatNumber(segment.value)}</span>
                                <span class="legend-percentage">${segment.percentage}%</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        } catch (error) {
            console.error('Error loading value distribution:', error);
            NotificationSystem.show('Failed to load value distribution', 'error');
        }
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

// Initialize the manager when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new StockMovementManager();
});
