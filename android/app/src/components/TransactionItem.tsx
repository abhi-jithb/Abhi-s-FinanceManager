// components/TransactionItem.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { deleteTransaction } from '../database/Database';

const categoryIcons: Record<string, string> = {
  // Expense categories
  food: 'fast-food-outline',
  travel: 'car-outline',
  unnecessary: 'cart-outline',
  work: 'laptop-outline',
  entertainment: 'game-controller-outline',
  health: 'medical-outline',
  utilities: 'home-outline',
  
  // Income categories
  salary: 'card-outline',
  freelancing: 'laptop-outline',
  business: 'briefcase-outline',
  investment: 'trending-up-outline',
  gift: 'gift-outline',
  
  // Default
  other: 'wallet-outline',
};

interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
}

interface TransactionItemProps {
  transaction: Transaction;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: () => void;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ 
  transaction, 
  onEdit,
  onDelete 
}) => {
  const { id, title, amount, date, type, category } = transaction;
  const isIncome = type === 'income';
  const iconName = categoryIcons[category] || categoryIcons.other;
  
  // Format date to be more readable
  const formattedDate = new Date(date).toLocaleDateString();

  const handleDelete = () => {
    Alert.alert(
      'Delete Transaction',
      `Are you sure you want to delete "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTransaction(id);
              onDelete?.();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete transaction');
              console.error(error);
            }
          },
        },
      ]
    );
  };

  const handleEdit = () => {
    onEdit?.(transaction);
  };

  return (
    <View style={styles.container}>
      <Icon name={iconName} size={24} color="#444" style={styles.icon} />
      <View style={styles.details}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.category}>{category.charAt(0).toUpperCase() + category.slice(1)}</Text>
        <Text style={styles.date}>{formattedDate}</Text>
      </View>
      <View style={styles.amountContainer}>
        <Text style={[styles.amount, { color: isIncome ? '#28a745' : '#dc3545' }]}>
          {isIncome ? '+' : '-'}₹{amount.toFixed(2)}
        </Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
            <Icon name="pencil-outline" size={16} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Icon name="trash-outline" size={16} color="#dc3545" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginVertical: 6,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  icon: {
    marginRight: 12,
  },
  details: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  category: {
    fontSize: 12,
    color: '#555',
    marginTop: 2,
  },
  date: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    backgroundColor: '#f0f8ff',
    borderRadius: 6,
    padding: 6,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  deleteButton: {
    backgroundColor: '#fff5f5',
    borderRadius: 6,
    padding: 6,
    borderWidth: 1,
    borderColor: '#dc3545',
  },
});

export default TransactionItem;
