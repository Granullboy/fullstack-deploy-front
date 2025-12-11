import type { Category } from '../../types/types';
import { CategorySelector } from '../CategorySelector';

import {
  Box,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  TextField,
} from '@mui/material';

interface Props {
  type: 'income' | 'expense';
  setType: (type: 'income' | 'expense') => void;
  amount: string;
  setAmount: (val: string) => void;
  category: number[];
  setCategory: React.Dispatch<React.SetStateAction<number[]>>;
  comment: string;
  setComment: (val: string) => void;
  categoriesList: Category[];
  onCancel: () => void;
  onSave: () => void;
}

export const TransactionForm = ({
  type,
  setType,
  amount,
  setAmount,
  category,
  setCategory,
  comment,
  setComment,
  categoriesList,
  onCancel,
  onSave,
}: Props) => {
  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <ToggleButtonGroup
        value={type}
        exclusive
        onChange={(_, val) => val && setType(val)}
      >
        <ToggleButton value="income">Income</ToggleButton>
        <ToggleButton value="expense">Expense</ToggleButton>
      </ToggleButtonGroup>

      <TextField
        type="number"
        label="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        fullWidth
      />

      <CategorySelector
        type={type}
        selectedIds={category}
        setSelectedIds={setCategory}
        categoriesList={categoriesList}
      />

      <TextField
        label="Comment"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        fullWidth
      />

      <Box display="flex" justifyContent="flex-end" gap={2}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="contained" onClick={onSave}>
          Save
        </Button>
      </Box>
    </Box>
  );
};
