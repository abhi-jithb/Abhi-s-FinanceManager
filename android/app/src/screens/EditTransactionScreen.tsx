import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { updateTransaction } from '../database/Database';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';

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

type EditTransactionScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Edit Transaction'
>;
type EditTransactionScreenRouteProp = RouteProp<RootStackParamList, 'Edit Transaction'>;

type Props = {
  navigation: EditTransactionScreenNavigationProp;
  route: EditTransactionScreenRouteProp;
};

const EditTransactionScreen: React.FC<Props> = ({ navigation, route }) => {
  const { transaction } = route.params;
  
  const [title, setTitle] = useState<string>(transaction.title);
  const [amount, setAmount] = useState<string>(transaction.amount.toString());
  const [type, setType] = useState<'income' | 'expense'>(transaction.type);
  const [category, setCategory] = useState<string>(transaction.category);

  const expenseCategories = [
    { label: 'Food & Dining', value: 'food' },
    { label: 'Travel & Transport', value: 'travel' },
    { label: 'Unnecessary Purchases', value: 'unnecessary' },
    { label: 'Work Tools', value: 'work' },
    { label: 'Entertainment', value: 'entertainment' },
    { label: 'Health & Medical', value: 'health' },
    { label: 'Utilities', value: 'utilities' },
    { label: 'Other', value: 'other' },
  ];

  const incomeCategories = [
    { label: 'Salary', value: 'salary' },
    { label: 'Freelancing', value: 'freelancing' },
    { label: 'Business', value: 'business' },
    { label: 'Investment', value: 'investment' },
    { label: 'Gift', value: 'gift' },
    { label: 'Other', value: 'other' },
  ];

  const currentCategories = type === 'income' ? incomeCategories : expenseCategories;

  const validateInputs = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return false;
    }
    if (!amount.trim() || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return false;
    }
    return true;
  };

  const updateTransactionData = async () => {
    if (!validateInputs()) return;

    try {
      await updateTransaction(
        transaction.id,
        title.trim(),
        parseFloat(amount),
        type,
        category
      );
      
      Alert.alert('Success', 'Transaction updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to update transaction');
      console.error(error);
    }
  };

  const resetCategory = () => {
    const validCategory = currentCategories.find(cat => cat.value === category);
    if (!validCategory) {
      setCategory(currentCategories[0].value);
    }
  };

  useEffect(() => {
    resetCategory();
  }, [type]);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Edit Transaction</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Title *</Text>
        <TextInput 
          value={title} 
          onChangeText={setTitle} 
          style={styles.input}
          placeholder="Enter transaction title"
          maxLength={50}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Amount (₹) *</Text>
        <TextInput
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          style={styles.input}
          placeholder="0.00"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Type *</Text>
        <View style={styles.typeSelector}>
          <TouchableOpacity 
            style={[styles.typeButton, type === 'expense' && styles.activeTypeButton]}
            onPress={() => setType('expense')}
          >
            <Text style={[styles.typeButtonText, type === 'expense' && styles.activeTypeButtonText]}>
              Expense
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.typeButton, type === 'income' && styles.activeTypeButton]}
            onPress={() => setType('income')}
          >
            <Text style={[styles.typeButtonText, type === 'income' && styles.activeTypeButtonText]}>
              Income
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Category *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={category}
            onValueChange={(value) => setCategory(value)}
            style={styles.picker}
          >
            {currentCategories.map((cat) => (
              <Picker.Item key={cat.value} label={cat.label} value={cat.value} />
            ))}
          </Picker>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.updateButton} onPress={updateTransactionData}>
          <Text style={styles.updateButtonText}>Update Transaction</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default EditTransactionScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
    color: '#333',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 4,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTypeButton: {
    backgroundColor: '#007AFF',
  },
  typeButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  activeTypeButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  picker: {
    height: 50,
  },
  buttonContainer: {
    marginTop: 30,
    gap: 12,
  },
  updateButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  updateButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
}); 