import SQLite, { SQLiteDatabase } from 'react-native-sqlite-storage';

// Enable debug mode for SQLite
SQLite.DEBUG(true);
SQLite.enablePromise(true);

// Database configuration
const database_name = "FinTrack.db";
const database_version = "1.0";
const database_displayname = "Finance Tracker Database";
const database_size = 200000;

let db: SQLiteDatabase | null = null;

/**
 * Get or create the SQLite database connection
 */
export const getDBConnection = async (): Promise<SQLiteDatabase> => {
  if (db) return db;

  db = await SQLite.openDatabase(
    database_name,
    database_version,
    database_displayname,
    database_size
  );

  return db;
};

/**
 * Create the necessary tables if they do not exist
 */
export const createTables = async (): Promise<void> => {
  const db = await getDBConnection();

  await db.executeSql(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      type TEXT NOT NULL, -- income / expense
      category TEXT NOT NULL,
      date TEXT NOT NULL
    );
  `);
};

/**
 * Update an existing transaction
 */
export const updateTransaction = async (
  id: number,
  title: string,
  amount: number,
  type: string,
  category: string
): Promise<void> => {
  const db = await getDBConnection();
  await db.executeSql(
    'UPDATE transactions SET title = ?, amount = ?, type = ?, category = ? WHERE id = ?',
    [title, amount, type, category, id]
  );
};

/**
 * Delete a specific transaction
 */
export const deleteTransaction = async (id: number): Promise<void> => {
  const db = await getDBConnection();
  await db.executeSql('DELETE FROM transactions WHERE id = ?', [id]);
};

/**
 * Delete all transactions (clear all data)
 */
export const clearAllTransactions = async (): Promise<void> => {
  const db = await getDBConnection();
  await db.executeSql('DELETE FROM transactions');
};

/**
 * Get transaction by ID
 */
export const getTransactionById = async (id: number): Promise<any> => {
  const db = await getDBConnection();
  const result = await db.executeSql('SELECT * FROM transactions WHERE id = ?', [id]);
  return result[0].rows.raw()[0];
};
