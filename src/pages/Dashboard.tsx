// src/pages/Dashboard.tsx
import { useEffect, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/reduxHooks';
import { fetchTransactions } from '../redux/slices/transactionSlice';
import { fetchCategories } from '../redux/slices/categorySlice';
import { createTransaction } from '../api/transactions';

import {
  Box,
  Button,
  Card,
  Typography,
  Select,
  MenuItem,
  Pagination,
} from '@mui/material';

import { TransactionList } from '../components/transactions/TransactionList';
import { TransactionForm } from '../components/transactions/TransactionForm';

export const Dashboard = () => {
  const dispatch = useAppDispatch();
  const { items: transactions } = useAppSelector((state) => state.transactions);
  const { items: categoriesList } = useAppSelector((state) => state.categories);
  const token = useAppSelector((state) => state.auth.token);

  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<number[]>([]);
  const [comment, setComment] = useState('');

  // Фильтр
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');

  // Пагинация
  const [page, setPage] = useState(1);
  const itemsPerPage = 5;

  const userId = token ? JSON.parse(atob(token.split('.')[1])).id : null;
  //console.log(userId);
  useEffect(() => {
    if (userId) {
      dispatch(fetchTransactions());
      dispatch(fetchCategories());
    }
  }, [dispatch, userId]);

  const filteredTransactions = useMemo(() => {
    if (filterType === 'all') return transactions;
    return transactions.filter((t) => t.type === filterType);
  }, [transactions, filterType]);

  const paginatedTransactions = useMemo(() => {
    const start = (page - 1) * itemsPerPage;
    return filteredTransactions.slice(start, start + itemsPerPage);
  }, [filteredTransactions, page]);

  const balance = useMemo(() => {
    return transactions.reduce(
      (acc, t) => (t.type === 'income' ? acc + t.amount : acc - t.amount),
      0
    );
  }, [transactions]);

  const handleAddTransaction = async () => {
    if (!amount || !category || !userId) return;

    const newTransaction = {
      user_id: [userId],
      amount: parseFloat(amount),
      type,
      category_id: category,
      comment,
      date: new Date().toISOString().split('T')[0],
    };

    try {
      await createTransaction(newTransaction);
      dispatch(fetchTransactions());
    } catch (err) {
      console.error('Create error:', err);
    }

    setAmount('');
    setCategory([]);
    setComment('');
    setType('income');
    setShowForm(false);
  };

  return (
    <Box maxWidth="800px" mx="auto" p={3}>
      <Typography variant="h4" textAlign="center" mb={3}>
        Dashboard
      </Typography>

      <Card sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6">Current Balance:</Typography>
        <Typography
          variant="h4"
          sx={{ color: balance >= 0 ? 'green' : 'red' }}
        >
          {balance} ₸
        </Typography>
      </Card>

      {/* Фильтрация */}
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Select
          value={filterType}
          onChange={(e) => {
            setFilterType(e.target.value as any);
            setPage(1);
          }}
          size="small"
        >
          <MenuItem value="all">All</MenuItem>
          <MenuItem value="income">Income</MenuItem>
          <MenuItem value="expense">Expense</MenuItem>
        </Select>

        {!showForm && (
          <Button variant="contained" onClick={() => setShowForm(true)}>
            + Add Transaction
          </Button>
        )}
      </Box>

      {/* Форма */}
      {showForm && (
        <Box mb={3}>
          <TransactionForm
            type={type}
            setType={setType}
            amount={amount}
            setAmount={setAmount}
            category={category}
            setCategory={setCategory}
            comment={comment}
            setComment={setComment}
            categoriesList={categoriesList}
            onCancel={() => setShowForm(false)}
            onSave={handleAddTransaction}
          />
        </Box>
      )}

      {/* Список */}
      <TransactionList
        transactions={paginatedTransactions}
        categories={categoriesList}
      />

      {/* Пагинация */}
      <Box display="flex" justifyContent="center" mt={2}>
        <Pagination
          count={Math.ceil(filteredTransactions.length / itemsPerPage)}
          page={page}
          onChange={(_, value) => setPage(value)}
        />
      </Box>
    </Box>
  );
};
