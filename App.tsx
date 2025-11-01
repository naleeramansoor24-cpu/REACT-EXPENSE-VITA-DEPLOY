
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Transaction, Category } from './types';
import Header from './components/Header';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Summary from './components/Summary';
import CategoryChart from './components/CategoryChart';
import EditModal from './components/EditModal';

const initialTransactions: Transaction[] = [
  { id: '1', description: 'Groceries from Whole Foods', amount: 125.60, category: Category.Groceries, date: '2023-10-26' },
  { id: '2', description: 'Monthly electricity bill', amount: 75.20, category: Category.Utilities, date: '2023-10-25' },
  { id: '3', description: 'Gas for car', amount: 45.00, category: Category.Transportation, date: '2023-10-24' },
  { id: '4', description: 'Movie tickets', amount: 30.00, category: Category.Entertainment, date: '2023-10-22' },
  { id: '5', description: 'Prescription refill', amount: 15.50, category: Category.Health, date: '2023-10-21' },
];

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const savedTransactions = localStorage.getItem('expense-tracker-transactions');
      if (savedTransactions) {
        return JSON.parse(savedTransactions);
      }
    } catch (error) {
      console.error("Error reading transactions from localStorage", error);
    }
    return initialTransactions;
  });

  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('expense-tracker-transactions', JSON.stringify(transactions));
    } catch (error) {
      console.error("Error saving transactions to localStorage", error);
    }
  }, [transactions]);


  const handleAddTransaction = useCallback((transaction: Omit<Transaction, 'id' | 'date'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
    };
    setTransactions(prev => [newTransaction, ...prev]);
  }, []);

  const handleDeleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, []);

  const handleStartEdit = useCallback((transaction: Transaction) => {
    setEditingTransaction(transaction);
  }, []);

  const handleCloseEdit = useCallback(() => {
    setEditingTransaction(null);
  }, []);

  const handleUpdateTransaction = useCallback((updatedTransaction: Transaction) => {
    setTransactions(prev => 
      prev.map(t => t.id === updatedTransaction.id ? updatedTransaction : t)
    );
    handleCloseEdit();
  }, [handleCloseEdit]);

  const totalExpenses = useMemo(() => {
    return transactions.reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const chartData = useMemo(() => {
    const categoryTotals = transactions.reduce((acc, transaction) => {
      acc[transaction.category] = (acc[transaction.category] || 0) + transaction.amount;
      return acc;
    }, {} as Record<Category, number>);

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2)),
    }));
  }, [transactions]);

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-1 flex flex-col gap-8">
            <Summary total={totalExpenses} />
            <ExpenseForm onAddTransaction={handleAddTransaction} />
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2 flex flex-col gap-8">
             <CategoryChart data={chartData} />
             <ExpenseList 
                transactions={transactions} 
                onDeleteTransaction={handleDeleteTransaction}
                onStartEdit={handleStartEdit}
             />
          </div>
        </div>
      </main>
      {editingTransaction && (
        <EditModal 
            transaction={editingTransaction}
            onUpdate={handleUpdateTransaction}
            onClose={handleCloseEdit}
        />
      )}
    </div>
  );
};

export default App;
