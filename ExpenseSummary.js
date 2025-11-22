import React, { useMemo } from 'react';
import './ExpenseSummary.css';

function ExpenseSummary({ expenses, total }) {
  const categoryTotals = useMemo(() => {
    const totals = {};
    expenses.forEach((expense) => {
      const category = expense.category || 'Uncategorized';
      totals[category] = (totals[category] || 0) + parseFloat(expense.amount || 0);
    });
    return totals;
  }, [expenses]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const categoryEntries = Object.entries(categoryTotals).sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <div className="expense-summary">
      <h2>Expense Summary</h2>

      <div className="summary-cards">
        <div className="summary-card total-card">
          <h3>Total Expenses</h3>
          <div className="summary-amount">{formatCurrency(total)}</div>
        </div>

        <div className="summary-card count-card">
          <h3>Total Transactions</h3>
          <div className="summary-amount">{expenses.length}</div>
        </div>
      </div>

      <div className="category-breakdown">
        <h3>Breakdown by Category</h3>
        {categoryEntries.length > 0 ? (
          <div className="category-list">
            {categoryEntries.map(([category, amount]) => {
              const percentage = total > 0 ? (amount / total) * 100 : 0;
              return (
                <div key={category} className="category-item">
                  <div className="category-header">
                    <span className="category-name">{category}</span>
                    <span className="category-amount">{formatCurrency(amount)}</span>
                  </div>
                  <div className="category-bar">
                    <div
                      className="category-bar-fill"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <div className="category-percentage">
                    {percentage.toFixed(1)}%
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="no-data">No expenses to summarize yet.</p>
        )}
      </div>
    </div>
  );
}

export default ExpenseSummary;

