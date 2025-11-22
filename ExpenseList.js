import React, { useState } from 'react';
import './ExpenseList.css';
import { deleteExpense } from '../services/expenseService';

function ExpenseList({ expenses, loading, onExpenseDeleted }) {
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleDelete = async (id) => {
    if (deleteConfirm === id) {
      try {
        await deleteExpense(id);
        onExpenseDeleted();
        setDeleteConfirm(null);
      } catch (error) {
        console.error('Error deleting expense:', error);
        alert('Failed to delete expense');
      }
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (loading) {
    return <div className="loading">Loading expenses...</div>;
  }

  if (expenses.length === 0) {
    return (
      <div className="empty-state">
        <p>No expenses found. Add your first expense or upload a receipt!</p>
      </div>
    );
  }

  return (
    <div className="expense-list">
      <h2>Your Expenses</h2>
      <div className="expenses-container">
        {expenses.map((expense) => (
          <div key={expense.id} className="expense-card">
            <div className="expense-header">
              <div className="expense-amount">{formatCurrency(expense.amount)}</div>
              <div className="expense-actions">
                <button
                  className="btn-delete"
                  onClick={() => handleDelete(expense.id)}
                >
                  {deleteConfirm === expense.id ? 'Confirm?' : '🗑️'}
                </button>
              </div>
            </div>
            <div className="expense-details">
              <h3>{expense.description || 'No description'}</h3>
              {expense.merchantName && (
                <p className="merchant">🏪 {expense.merchantName}</p>
              )}
              {expense.category && (
                <span className="category-badge">{expense.category}</span>
              )}
              <p className="date">{formatDate(expense.expenseDate)}</p>
            </div>
            {expense.receiptPath && (
              <div className="receipt-indicator">
                📄 Receipt available
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ExpenseList;

