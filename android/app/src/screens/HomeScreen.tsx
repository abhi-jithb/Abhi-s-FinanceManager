import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ListRenderItem,
  RefreshControl,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { getDBConnection, clearAllTransactions } from '../database/Database';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import TransactionItem from '../components/TransactionItem';
import Icon from 'react-native-vector-icons/Ionicons';

interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
}

type RootStackParamList = {
  Home: undefined;
  'Add Transaction': undefined;
  'Edit Transaction': { transaction: Transaction };
  Analytics: undefined;
};

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;
type HomeScreenRouteProp = RouteProp<RootStackParamList, 'Home'>;

type Props = {
  navigation: HomeScreenNavigationProp;
  route: HomeScreenRouteProp;
};

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [income, setIncome] = useState<number>(0);
  const [expense, setExpense] = useState<number>(0);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const loadData = async () => {
    try {
      const db = await getDBConnection();
      const result = await db.executeSql('SELECT * FROM transactions ORDER BY date DESC');
      const rows: Transaction[] = result[0].rows.raw();

      setTransactions(rows);

      let incomeTotal = 0;
      let expenseTotal = 0;

      rows.forEach((t) => {
        if (t.type === 'income') incomeTotal += t.amount;
        else expenseTotal += t.amount;
      });

      setIncome(incomeTotal);
      setExpense(expenseTotal);
      setBalance(incomeTotal - expenseTotal);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    navigation.navigate('Edit Transaction', { transaction });
  };

  const handleDeleteTransaction = () => {
    loadData(); // Refresh data after deletion
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete ALL transactions? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllTransactions();
              await loadData();
              Alert.alert('Success', 'All transactions have been deleted');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
              console.error(error);
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const renderTransaction: ListRenderItem<Transaction> = ({ item }) => (
    <TransactionItem 
      transaction={item} 
      onEdit={handleEditTransaction}
      onDelete={handleDeleteTransaction}
    />
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Icon name="wallet-outline" size={80} color="#ccc" />
      <Text style={styles.emptyText}>No transactions yet</Text>
      <Text style={styles.emptySubText}>Start by adding your first transaction</Text>
    </View>
  );

  const renderHeader = () => (
    <View>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>💰 FinTrack</Text>
          <Text style={styles.headerSubtitle}>Personal Finance Manager</Text>
        </View>
        {transactions.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={handleClearAllData}>
            <Icon name="trash-outline" size={20} color="#dc3545" />
            <Text style={styles.clearButtonText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <View style={styles.balanceSection}>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <Text style={[styles.balanceAmount, { color: balance >= 0 ? '#28a745' : '#dc3545' }]}>
              ₹{balance.toFixed(2)}
            </Text>
          </View>
          
          <View style={styles.incomeExpenseRow}>
            <View style={styles.incomeExpenseItem}>
              <View style={[styles.indicator, { backgroundColor: '#28a745' }]} />
              <View>
                <Text style={styles.incomeExpenseLabel}>Income</Text>
                <Text style={styles.incomeAmount}>₹{income.toFixed(2)}</Text>
              </View>
            </View>
            
            <View style={styles.incomeExpenseItem}>
              <View style={[styles.indicator, { backgroundColor: '#dc3545' }]} />
              <View>
                <Text style={styles.incomeExpenseLabel}>Expense</Text>
                <Text style={styles.expenseAmount}>₹{expense.toFixed(2)}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.transactionsHeader}>
        <Text style={styles.transactionsTitle}>Recent Transactions</Text>
        <Text style={styles.transactionsCount}>
          {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderTransaction}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyComponent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        style={styles.transactionsList}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={styles.addButton} 
          onPress={() => navigation.navigate('Add Transaction')}
        >
          <Icon name="add" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Add Transaction</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.analyticsButton} 
          onPress={() => navigation.navigate('Analytics')}
        >
          <Icon name="bar-chart" size={20} color="#007AFF" />
          <Text style={styles.analyticsButtonText}>Analytics</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  headerTitle: { 
    fontSize: 28, 
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dc3545',
    backgroundColor: '#fff',
  },
  clearButtonText: {
    color: '#dc3545',
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  summaryContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  balanceSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  incomeExpenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  incomeExpenseItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  incomeExpenseLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  incomeAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#28a745',
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#dc3545',
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  transactionsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  transactionsCount: {
    fontSize: 14,
    color: '#666',
  },
  transactionsList: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 15,
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 12,
  },
  addButton: {
    flex: 2,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  analyticsButton: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  analyticsButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
});
