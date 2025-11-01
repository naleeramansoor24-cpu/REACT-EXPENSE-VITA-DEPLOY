
export enum Category {
  Groceries = 'Groceries',
  Utilities = 'Utilities',
  Transportation = 'Transportation',
  Entertainment = 'Entertainment',
  Health = 'Health',
  Other = 'Other',
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  category: Category;
  date: string;
}
