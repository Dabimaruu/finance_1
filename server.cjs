"use strict";
var express = require("express");
var cors = require("cors");
var path = require("path");
var app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Customers
var customers = [
  { customer_id: 1, name: "Acme Corporation", contact_info: "acme@example.com", address: "123 Main St, Springfield" },
  { customer_id: 2, name: "Beta LLC", contact_info: "beta@example.com", address: "456 Oak Ave, Metropolis" },
  { customer_id: 3, name: "Gamma Industries", contact_info: "gamma@example.com", address: "789 Pine Rd, Gotham" }
];

// Sales Orders
var sales_orders = [
  { order_id: 101, customer_id: 1, order_date: "2025-08-01", total_amount: 1200.00, order_status: "delivered", payment_status: "paid", product_name: "Widget A", quantity: 10, tax_rate: 0.07 },
  { order_id: 102, customer_id: 2, order_date: "2025-08-03", total_amount: 800.00, order_status: "pending", payment_status: "unpaid", product_name: "Widget B", quantity: 5, tax_rate: 0.07 },
  { order_id: 103, customer_id: 1, order_date: "2025-08-05", total_amount: 500.00, order_status: "delivered", payment_status: "paid", product_name: "Widget C", quantity: 2, tax_rate: 0.05 },
  { order_id: 104, customer_id: 3, order_date: "2025-08-07", total_amount: 2000.00, order_status: "delivered", payment_status: "unpaid", product_name: "Widget D", quantity: 20, tax_rate: 0.10 },
  { order_id: 105, customer_id: 2, order_date: "2025-08-10", total_amount: 1500.00, order_status: "delivered", payment_status: "paid", product_name: "Widget E", quantity: 15, tax_rate: 0.07 }
];

// Employees
var employees = [
  { employee_id: 1, first_name: "Alice", last_name: "Smith", department: "Sales", position: "Sales Manager" },
  { employee_id: 2, first_name: "Bob", last_name: "Johnson", department: "HR", position: "HR Specialist" },
  { employee_id: 3, first_name: "Carol", last_name: "Williams", department: "Finance", position: "Accountant" }
];

// Employee Salary
var employee_salary = [
  { employee_id: 1, hourly_rate: 30 },
  { employee_id: 2, hourly_rate: 25 },
  { employee_id: 3, hourly_rate: 28 }
];

// Attendance (for August 2025)
var attendance = [
  { employee_id: 1, time_in: "2025-08-01T09:00:00", time_out: "2025-08-01T17:00:00" },
  { employee_id: 1, time_in: "2025-08-02T09:00:00", time_out: "2025-08-02T17:00:00" },
  { employee_id: 2, time_in: "2025-08-01T09:00:00", time_out: "2025-08-01T17:00:00" },
  { employee_id: 2, time_in: "2025-08-02T09:00:00", time_out: "2025-08-02T17:00:00" },
  { employee_id: 3, time_in: "2025-08-01T09:00:00", time_out: "2025-08-01T17:00:00" },
  { employee_id: 3, time_in: "2025-08-02T09:00:00", time_out: "2025-08-02T17:00:00" }
];

var total_hours_worked = { 1: 160, 2: 152, 3: 168 };

var employee_benefits = [
  { employee_id: 1, benefit_type: "Health Insurance", amount: 200 },
  { employee_id: 1, benefit_type: "Transport Allowance", amount: 100 },
  { employee_id: 2, benefit_type: "Health Insurance", amount: 180 },
  { employee_id: 3, benefit_type: "Health Insurance", amount: 220 },
  { employee_id: 3, benefit_type: "Meal Allowance", amount: 80 }
];

var cogs = 1800;
var operating_expenses = [
  { expense_name: "Rent", amount: 1200 },
  { expense_name: "Utilities", amount: 300 },
  { expense_name: "Marketing", amount: 500 }
];

function getTaxableSales() {
  return sales_orders.filter(function(o) { return o.order_status === "delivered" && o.payment_status === "paid"; }).reduce(function(sum, o) { return sum + o.total_amount; }, 0);
}
function getPayrollExpenses() {
  var total = 0;
  employees.forEach(function(emp) {
    var hours = total_hours_worked[emp.employee_id] || 0;
    var salaryObj = employee_salary.find(function(s) { return s.employee_id === emp.employee_id; });
    var salary = salaryObj ? salaryObj.hourly_rate : 0;
    var benefits = employee_benefits.filter(function(b) { return b.employee_id === emp.employee_id; }).reduce(function(sum, b) { return sum + b.amount; }, 0);
    total += (hours * salary) + benefits;
  });
  return total;
}
function getGrossProfit() { return getTaxableSales() - cogs; }
function getNetProfit() {
  var gross = getGrossProfit();
  var payroll = getPayrollExpenses();
  var opEx = operating_expenses.reduce(function(sum, e) { return sum + e.amount; }, 0);
  return gross - payroll - opEx;
}
function getFinanceSummary() {
  var taxableSales = getTaxableSales();
  var payroll = getPayrollExpenses();
  var grossProfit = getGrossProfit();
  var netProfit = getNetProfit();
  var opEx = operating_expenses.reduce(function(sum, e) { return sum + e.amount; }, 0);
  return {
    taxableSales: taxableSales,
    grossProfit: grossProfit,
    payrollExpenses: payroll,
    operatingExpenses: opEx,
    netProfit: netProfit
  };
}

app.get("/api/finance/summary", function(req, res) {
  res.json(getFinanceSummary());
});
app.get("/api/finance/taxable-sales", function(req, res) {
  res.json({ taxableSales: getTaxableSales() });
});
app.get("/api/finance/payroll-expenses", function(req, res) {
  res.json({ payrollExpenses: getPayrollExpenses() });
});
app.get("/api/finance/gross-profit", function(req, res) {
  res.json({ grossProfit: getGrossProfit() });
});
app.get("/api/finance/net-profit", function(req, res) {
  res.json({ netProfit: getNetProfit() });
});
app.get('/', function(req, res) {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

module.exports = {
  customers: customers,
  sales_orders: sales_orders,
  employees: employees,
  employee_salary: employee_salary,
  attendance: attendance,
  employee_benefits: employee_benefits,
  cogs: cogs,
  operating_expenses: operating_expenses,
  getTaxableSales: getTaxableSales,
  getPayrollExpenses: getPayrollExpenses,
  getGrossProfit: getGrossProfit,
  getNetProfit: getNetProfit,
  getFinanceSummary: getFinanceSummary
};


// --- Static mock endpoints for all modules ---

// General Ledger - Calculated
app.get('/api/general-ledger', function(req, res) {
  // Revenue: sum of delivered & paid sales_orders
  const revenue = sales_orders
    .filter(o => o.order_status === 'delivered' && o.payment_status === 'paid')
    .reduce((sum, o) => sum + o.total_amount, 0);

  // COGS: static value
  const cogsTotal = cogs;

  // Payroll: sum of all employee net pay
  const payrollTotal = employees.reduce((sum, e) => {
    const rate = employee_salary.find(s => s.employee_id === e.employee_id)?.hourly_rate || 0;
    const hours = total_hours_worked[e.employee_id] || 0;
    return sum + (rate * hours);
  }, 0);

  // Operating Expenses
  const opExTotal = operating_expenses.reduce((sum, e) => sum + e.amount, 0);

  // Expenses = COGS + Payroll + OpEx
  const expenses = cogsTotal + payrollTotal + opExTotal;

  // Net Income = Revenue - Expenses
  const netIncome = revenue - expenses;

  // Assets: sum of asset values (simulate with asset management static data)
  const assets = [
    { name: 'Office Building', value: 500000 },
    { name: 'Company Car', value: 30000 },
    { name: 'Laptop', value: 1500 }
  ];
  const totalAssets = assets.reduce((sum, a) => sum + a.value, 0);

  // Liabilities: sum of accounts payable
  const liabilities = [
    { name: 'Accounts Payable', value: 1500 }
  ];
  const totalLiabilities = liabilities.reduce((sum, l) => sum + l.value, 0);

  // Equity = Assets - Liabilities
  const equity = totalAssets - totalLiabilities;

  // Journal Entries: AR, COGS, Payroll
  const arEntries = sales_orders.map(o => ({
    id: o.order_id,
    date: o.order_date,
    description: `AR: ${customers.find(c => c.customer_id === o.customer_id)?.name || ''}`,
    amount: o.total_amount,
    type: 'revenue',
    status: o.payment_status
  }));
  const cogsEntries = [
    { id: 201, date: '2025-08-02', description: 'COGS: Widget A', amount: cogsTotal, type: 'cogs', status: 'posted' }
  ];
  const payrollEntries = employees.map(e => ({
    id: e.employee_id,
    date: '2025-08',
    description: 'Payroll Expense',
    amount: (employee_salary.find(s => s.employee_id === e.employee_id)?.hourly_rate || 0) * (total_hours_worked[e.employee_id] || 0),
    type: 'payroll',
    status: 'posted'
  }));
  const journalEntries = [...arEntries, ...cogsEntries, ...payrollEntries].sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json({
    summary: {
      totalAssets,
      totalLiabilities,
      equity,
      revenue,
      expenses,
      netIncome,
      trend: '+0.0%'
    },
    journalEntries,
    assets,
    liabilities
  });
});

// Payroll - Calculated
app.get('/api/payroll', function(req, res) {
  // Calculate salary, net pay, gross pay, and benefits for each employee
  const salaryComputation = employees.map(e => {
    const rate = employee_salary.find(s => s.employee_id === e.employee_id)?.hourly_rate || 0;
    const hours = total_hours_worked[e.employee_id] || 0;
    const gross_pay = rate * hours;
    // Net pay: gross - total benefits (simulate deductions)
    const benefits = employee_benefits.filter(b => b.employee_id === e.employee_id).reduce((sum, b) => sum + b.amount, 0);
    const net_pay = gross_pay - benefits;
    return {
      id: e.employee_id,
      name: e.first_name + ' ' + e.last_name,
      department: e.department,
      position: e.position,
      salary: gross_pay,
      net_pay: net_pay,
      gross_pay: gross_pay,
      ot_pay: 0,
      status: 'active'
    };
  });

  // Payroll summary
  const totalEmployees = salaryComputation.length;
  const monthlyPayroll = salaryComputation.reduce((sum, emp) => sum + emp.net_pay, 0);
  const averageSalary = totalEmployees ? (monthlyPayroll / totalEmployees) : 0;
  // For trend, compare to previous month (simulate as same for now)
  const payrollTrend = '+0.0%';

  // Benefits summary
  const benefitsSummary = {};
  employee_benefits.forEach(b => {
    const key = b.benefit_type.replace(/\s/g, '').toLowerCase();
    benefitsSummary[key] = (benefitsSummary[key] || 0) + b.amount;
  });

  // Attendance records
  const attendanceRecords = attendance.map(a => ({
    employee_id: a.employee_id,
    date: a.time_in.split('T')[0],
    status: 'present',
    hours_worked: 8
  }));

  res.json({
    summary: {
      totalEmployees,
      monthlyPayroll,
      averageSalary,
      payrollTrend
    },
    salaryComputation,
    employee_benefits: benefitsSummary,
    attendanceRecords
  });
});

// Payables & Receivables - Calculated
app.get('/api/payables-receivables', function(req, res) {
  // Accounts Receivable: unpaid or partially paid sales orders
  const accountsReceivable = sales_orders.filter(o => o.payment_status !== 'paid').map(o => ({
    order_id: o.order_id,
    customer_id: o.customer_id,
    customer_name: customers.find(c => c.customer_id === o.customer_id)?.name || '',
    total_amount: o.total_amount,
    order_date: o.order_date,
    payment_status: o.payment_status
  }));
  // Accounts Payable: static example
  const accountsPayable = [
    { shipment_id: 301, material_name: 'Office Supplies', total_value: 1500, date_shipped: '2025-08-11', status: 'pending' }
  ];
  // Totals
  const totalReceivables = accountsReceivable.reduce((sum, ar) => sum + ar.total_amount, 0);
  const totalPayables = accountsPayable.reduce((sum, ap) => sum + ap.total_value, 0);
  const netPosition = totalReceivables - totalPayables;
  // Aging analysis (all current for static)
  const aging = {
    receivables: { current: totalReceivables },
    payables: { current: totalPayables }
  };
  // Outstanding invoices (unpaid sales orders)
  const outstandingInvoices = accountsReceivable;
  // Pending payments (all payables)
  const pendingPayments = accountsPayable;
  // Recent transactions (last 5 AR/AP)
  const recentTransactions = [
    ...accountsReceivable.slice(-3).map(ar => ({ id: ar.order_id, date: ar.order_date, type: 'payment_received', amount: ar.total_amount, entity: ar.customer_name })),
    ...accountsPayable.slice(-2).map(ap => ({ id: ap.shipment_id, date: ap.date_shipped, type: 'payment_sent', amount: ap.total_value, entity: ap.material_name }))
  ];
  res.json({
    summary: { totalReceivables, totalPayables, netPosition },
    accountsReceivable,
    accountsPayable,
    aging,
    outstandingInvoices,
    pendingPayments,
    recentTransactions
  });
});

// Asset Management - Calculated
app.get('/api/assets', function(req, res) {
  const assetList = [
    { asset_id: 1, name: 'Office Building', category: 'Real Estate', value: 500000, status: 'active', depreciation: 5000 },
    { asset_id: 2, name: 'Company Car', category: 'Vehicle', value: 30000, status: 'maintenance', depreciation: 300 },
    { asset_id: 3, name: 'Laptop', category: 'IT Equipment', value: 1500, status: 'active', depreciation: 50 }
  ];
  const totalValue = assetList.reduce((sum, a) => sum + a.value, 0);
  const active = assetList.filter(a => a.status === 'active').length;
  const maintenance = assetList.filter(a => a.status === 'maintenance').length;
  const disposed = assetList.filter(a => a.status === 'disposed').length;
  const assetCategories = [
    { category: 'Real Estate', count: 1, value: 500000 },
    { category: 'Vehicle', count: 1, value: 30000 },
    { category: 'IT Equipment', count: 1, value: 1500 }
  ];
  const recentActivities = [
    { id: 1, type: 'maintenance', asset: 'Company Car', date: '2025-08-10', description: 'Oil change', amount: 200 },
    { id: 2, type: 'acquisition', asset: 'Laptop', date: '2025-08-01', description: 'New laptop purchased', amount: 1500 }
  ];
  const maintenanceSchedule = [
    { id: 1, asset: 'Company Car', date: '2025-08-20', priority: 'high', description: 'Tire replacement' }
  ];
  res.json({
    assetSummary: { totalAssets: assetList.length, totalValue, active, maintenance, disposed },
    assetCategories,
    assetList,
    recentActivities,
    maintenanceSchedule
  });
});

// Stock Movement - Calculated
app.get('/api/stock-movement', function(req, res) {
  // Material Shipments (simulate inbound)
  const materialShipments = [
    { id: 401, type: 'inbound', product: 'Widget A', quantity: 100, date: '2025-08-01', status: 'received' },
    { id: 402, type: 'inbound', product: 'Widget B', quantity: 200, date: '2025-08-03', status: 'received' }
  ];
  // Order Shipments (simulate outbound)
  const orderShipments = sales_orders.filter(o => o.order_status === 'delivered').map(o => ({
    id: o.order_id,
    type: 'outbound',
    product: o.product_name,
    quantity: o.quantity,
    date: o.order_date,
    status: o.payment_status === 'paid' ? 'shipped' : 'pending'
  }));
  // COGS updates
  const cogsUpdates = orderShipments.map(s => ({
    order_id: s.id,
    product: s.product,
    shipped_qty: s.quantity,
    cogs: s.quantity * 100 // Example: 100 per unit
  }));
  // Summary
  const totalItems = materialShipments.length + orderShipments.length;
  res.json({
    materialShipments,
    orderShipments,
    cogsUpdates,
    totalItems
  });
});

// Tax Management - Calculated
app.get('/api/tax', function(req, res) {
  // Taxable sales: delivered & paid
  const taxableSales = sales_orders.filter(o => o.order_status === 'delivered' && o.payment_status === 'paid');
  const totalTaxableSales = taxableSales.reduce((sum, s) => sum + s.total_amount, 0);
  // Deductible material: static
  const deductibleMaterial = [ { name: 'Office Supplies', total_value: 1200 } ];
  // Deductible payroll: sum of all net pay
  const deductiblePayroll = employees.map(e => ({
    employee_id: e.employee_id,
    net_pay: (employee_salary.find(s => s.employee_id === e.employee_id)?.hourly_rate || 0) * (total_hours_worked[e.employee_id] || 0)
  }));
  const totalDeductiblePayroll = deductiblePayroll.reduce((sum, p) => sum + p.net_pay, 0);
  // Tax liability: 10% of taxable sales
  const totalTaxLiability = totalTaxableSales * 0.1;
  // Paid taxes: static
  const paidTaxes = 0;
  // Remaining taxes
  const remainingTaxes = totalTaxLiability - paidTaxes;
  res.json({
    taxableSales,
    totalTaxableSales,
    deductibleMaterial,
    deductiblePayroll,
    totalDeductiblePayroll,
    totalTaxLiability,
    paidTaxes,
    remainingTaxes,
    nextPaymentDue: '2025-09-15',
    effectiveRate: '10%',
    yearOverYearChange: '+0.0%',
    lastUpdated: new Date().toISOString(),
    availableCredits: 0
  });
});

// Budgeting - Calculated
app.get('/api/budgeting', function(req, res) {
  // Example budgets for each department
  const budget = [
    { department: 'Sales', budget_amount: 12000, actual_amount: 11000 },
    { department: 'Operations', budget_amount: 9000, actual_amount: 9500 },
    { department: 'HR', budget_amount: 5000, actual_amount: 4800 }
  ];
  // Budget actuals
  const totalBudget = budget.reduce((sum, b) => sum + b.budget_amount, 0);
  const totalActual = budget.reduce((sum, b) => sum + b.actual_amount, 0);
  const budgetActual = {
    revenue: { actual: totalActual, budget: totalBudget },
    expenses: { actual: totalActual * 0.7, budget: totalBudget * 0.7 },
    profit: { actual: totalActual * 0.3, budget: totalBudget * 0.3 }
  };
  // Expense logs
  const expenseLogs = [
    { date: '2025-08-01', department: 'Sales', type: 'Travel', description: 'Client visit', amount: 500 },
    { date: '2025-08-03', department: 'Operations', type: 'Supplies', description: 'Office supplies', amount: 300 }
  ];
  res.json({
    budget,
    budgetActual,
    expenseLogs
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, function() {
  console.log('Finance system backend running on port ' + PORT);
});
