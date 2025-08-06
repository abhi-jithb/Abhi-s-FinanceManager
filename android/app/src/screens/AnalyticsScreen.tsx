import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Dimensions,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  StatusBar
} from 'react-native';
import { getDBConnection } from '../database/Database';
import { PieChart, LineChart } from 'react-native-chart-kit';
import Icon from 'react-native-vector-icons/Ionicons';

const screenWidth = Dimensions.get("window").width;

interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
}

interface PieData {
  name: string;
  amount: number;
  color: string;
  legendFontColor: string;
  legendFontSize: number;
}

interface MonthlyData {
  labels: string[];
  data: number[];
}

export default function AnalyticsScreen() {
  const [categoryData, setCategoryData] = useState<PieData[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData>({ labels: [], data: [] });
  const [loading, setLoading] = useState<boolean>(true);
  const [totalExpense, setTotalExpense] = useState<number>(0);
  const [totalIncome, setTotalIncome] = useState<number>(0);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const db = await getDBConnection();
      const result = await db.executeSql('SELECT * FROM transactions');
      const rows: Transaction[] = result[0].rows.raw();

      const categoryMap: { [key: string]: number } = {};
      const monthlyMap: { [key: string]: number } = {};
      let expenseTotal = 0;
      let incomeTotal = 0;

      rows.forEach(t => {
        const month = new Date(t.date).toLocaleString('default', { month: 'short', year: '2-digit' });

        if (t.type === 'expense') {
          categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
          monthlyMap[month] = (monthlyMap[month] || 0) + t.amount;
          expenseTotal += t.amount;
        } else {
          incomeTotal += t.amount;
        }
      });

      // Sort months chronologically
      const sortedMonths = Object.keys(monthlyMap).sort((a, b) => {
        const dateA = new Date(a);
        const dateB = new Date(b);
        return dateA.getTime() - dateB.getTime();
      });

      const pieData: PieData[] = Object.keys(categoryMap).map((cat, i) => ({
        name: cat.charAt(0).toUpperCase() + cat.slice(1),
        amount: categoryMap[cat],
        color: chartColors[i % chartColors.length],
        legendFontColor: "#333",
        legendFontSize: 12,
      }));

      const lineLabels = sortedMonths;
      const lineData = sortedMonths.map(month => monthlyMap[month]);

      setCategoryData(pieData);
      setMonthlyData({ labels: lineLabels, data: lineData });
      setTotalExpense(expenseTotal);
      setTotalIncome(incomeTotal);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading analytics...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderEmptyChart = (title: string, subtitle: string) => (
    <View style={styles.emptyChartContainer}>
      <Icon name="bar-chart-outline" size={50} color="#ccc" />
      <Text style={styles.emptyChartTitle}>{title}</Text>
      <Text style={styles.emptyChartSubtitle}>{subtitle}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>📊 Analytics</Text>
        <Text style={styles.headerSubtitle}>Your spending insights</Text>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Summary Cards */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Expenses</Text>
            <Text style={styles.summaryAmount}>₹{totalExpense.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Income</Text>
            <Text style={[styles.summaryAmount, { color: '#28a745' }]}>₹{totalIncome.toFixed(2)}</Text>
          </View>
        </View>

        {/* Expense by Category */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>💳 Expense by Category</Text>
          {categoryData.length > 0 ? (
            <View style={styles.chartWrapper}>
              <PieChart
                data={categoryData}
                width={screenWidth - 40}
                height={220}
                accessor="amount"
                backgroundColor="transparent"
                paddingLeft="15"
                chartConfig={chartConfig}
                center={[10, 0]}
              />
            </View>
          ) : (
            renderEmptyChart(
              "No expense data",
              "Start adding expenses to see category breakdown"
            )
          )}
        </View>

        {/* Monthly Expense Trend */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>📈 Monthly Expense Trend</Text>
          {monthlyData.labels.length > 0 && monthlyData.data.length > 0 ? (
            <View style={styles.chartWrapper}>
              <LineChart
                data={{
                  labels: monthlyData.labels,
                  datasets: [{
                    data: monthlyData.data,
                    color: (opacity = 1) => `rgba(220, 53, 69, ${opacity})`,
                    strokeWidth: 3
                  }],
                }}
                width={screenWidth - 40}
                height={220}
                chartConfig={lineChartConfig}
                bezier
                style={styles.lineChart}
              />
            </View>
          ) : (
            renderEmptyChart(
              "No trend data",
              "Add transactions from different months to see trends"
            )
          )}
        </View>

        {/* Category Breakdown List */}
        {categoryData.length > 0 && (
          <View style={styles.categoryListContainer}>
            <Text style={styles.chartTitle}>📋 Category Breakdown</Text>
            {categoryData.map((item, index) => (
              <View key={index} style={styles.categoryItem}>
                <View style={styles.categoryInfo}>
                  <View style={[styles.categoryColor, { backgroundColor: item.color }]} />
                  <Text style={styles.categoryName}>{item.name}</Text>
                </View>
                <View style={styles.categoryAmountContainer}>
                  <Text style={styles.categoryAmount}>₹{item.amount.toFixed(2)}</Text>
                  <Text style={styles.categoryPercentage}>
                    {((item.amount / totalExpense) * 100).toFixed(1)}%
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const chartColors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD", "#98D8C8", "#F7DC6F"];

const chartConfig = {
  backgroundGradientFrom: "#fff",
  backgroundGradientTo: "#fff",
  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  labelColor: () => '#666',
  strokeWidth: 2,
  useShadowColorFromDataset: false,
};

const lineChartConfig = {
  backgroundGradientFrom: "#fff",
  backgroundGradientTo: "#fff",
  color: (opacity = 1) => `rgba(220, 53, 69, ${opacity})`,
  labelColor: () => '#666',
  strokeWidth: 3,
  propsForDots: {
    r: "6",
    strokeWidth: "2",
    stroke: "#dc3545"
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa'
  },
  header: {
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
  scrollContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#dc3545',
  },
  chartContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  chartWrapper: {
    alignItems: 'center',
  },
  lineChart: {
    borderRadius: 8,
  },
  emptyChartContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyChartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginTop: 10,
  },
  emptyChartSubtitle: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
    textAlign: 'center',
  },
  categoryListContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginVertical: 10,
    marginBottom: 30,
    borderRadius: 12,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  categoryName: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  categoryAmountContainer: {
    alignItems: 'flex-end',
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  categoryPercentage: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});
