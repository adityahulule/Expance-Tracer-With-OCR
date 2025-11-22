import React, { useState, useEffect } from 'react';
import './App.css';
import ExpenseList from './components/ExpenseList';
import ExpenseForm from './components/ExpenseForm';
import ReceiptUpload from './components/ReceiptUpload';
import ExpenseSummary from './components/ExpenseSummary';
import { getExpenses, getTotalExpenses } from './services/expenseService';

function App() {
  const [expenses, setExpenses] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('list');

  useEffect(() => {
    loadExpenses();
    loadTotal();
  }, []);

  const loadExpenses = async () => {
    try {
      const data = await getExpenses();
      setExpenses(data);
    } catch (error) {
      console.error('Error loading expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTotal = async () => {
    try {
      const data = await getTotalExpenses();
      setTotal(data.total);
    } catch (error) {
      console.error('Error loading total:', error);
    }
  };

  const handleExpenseAdded = () => {
    loadExpenses();
    loadTotal();
  };

  const handleExpenseDeleted = () => {
    loadExpenses();
    loadTotal();
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>💰 Expense Tracker</h1>
        <p>Track your expenses with OCR-powered receipt scanning</p>
      </header>

      <div className="app-container">
        <nav className="tab-navigation">
          <button
            className={activeTab === 'list' ? 'active' : ''}
            onClick={() => setActiveTab('list')}
          >
            📋 Expenses
          </button>
          <button
            className={activeTab === 'add' ? 'active' : ''}
            onClick={() => setActiveTab('add')}
          >
            ➕ Add Expense
          </button>
          <button
            className={activeTab === 'upload' ? 'active' : ''}
            onClick={() => setActiveTab('upload')}
          >
            📷 Upload Receipt
          </button>
          <button
            className={activeTab === 'summary' ? 'active' : ''}
            onClick={() => setActiveTab('summary')}
          >
            📊 Summary
          </button>
        </nav>

        <div className="tab-content">
          {activeTab === 'list' && (
            <ExpenseList
              expenses={expenses}
              loading={loading}
              onExpenseDeleted={handleExpenseDeleted}
            />
          )}
          {activeTab === 'add' && (
            <ExpenseForm onExpenseAdded={handleExpenseAdded} />
          )}
          {activeTab === 'upload' && (
            <ReceiptUpload onExpenseAdded={handleExpenseAdded} />
          )}
          {activeTab === 'summary' && (
            <ExpenseSummary expenses={expenses} total={total} />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;

