import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../hooks/reduxHooks';
import { editTransaction, removeTransaction } from '../../redux/slices/transactionSlice';
import type { Transaction, Category } from '../../types/types';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  TextField,
  Button,
  Paper,
} from '@mui/material';

import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

interface Props {
  transactions: Transaction[];
  categories: Category[];
}

export const TransactionList = ({ transactions, categories }: Props) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState<Partial<Transaction>>({});

  const handleDelete = (id: number) => {
    dispatch(removeTransaction(id));
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingId(transaction.id ?? null);
    setEditData({ ...transaction });
  };

  const handleSave = () => {
    if (editingId != null) {
      dispatch(editTransaction({ id: editingId, data: editData }));
      setEditingId(null);
    }
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Category</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell>Comment</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {transactions.map((t) => {
            const categoryName =
              categories.find((c) => c.id === t.category_id?.[0])?.name ||
              `Category #${t.category_id?.[0]}`;
            const isEditing = editingId === t.id;

            return (
              <TableRow key={t.id} hover>
                {isEditing ? (
                  <>
                    <TableCell>{categoryName}</TableCell>
                    <TableCell>{t.date}</TableCell>

                    <TableCell>
                      <TextField
                        value={editData.amount}
                        onChange={(e) =>
                          setEditData({ ...editData, amount: +e.target.value })
                        }
                        size="small"
                      />
                    </TableCell>

                    <TableCell>
                      <TextField
                        value={editData.comment ?? ''}
                        onChange={(e) =>
                          setEditData({ ...editData, comment: e.target.value })
                        }
                        size="small"
                      />
                    </TableCell>

                    <TableCell align="right">
                      <Button onClick={handleSave} variant="contained" size="small">
                        Save
                      </Button>
                      <Button
                        onClick={() => setEditingId(null)}
                        size="small"
                        sx={{ ml: 1 }}
                      >
                        Cancel
                      </Button>
                    </TableCell>
                  </>
                ) : (
                  <>
                    <TableCell>{categoryName}</TableCell>
                    <TableCell>{t.date}</TableCell>
                    <TableCell
                      sx={{ color: t.type === 'income' ? 'green' : 'red' }}
                    >
                      {t.type === 'income' ? '+' : '-'}
                      {t.amount} ₸
                    </TableCell>

                    <TableCell>{t.comment}</TableCell>

                    <TableCell align="right">
                      <IconButton onClick={() => handleEdit(t)}>
                        <EditIcon />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(t.id!)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Paper>
  );
};
