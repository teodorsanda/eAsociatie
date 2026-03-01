import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import api from '../services/api';

const DashboardScreen = ({ navigation }: any) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    announcements: [],
    payments: [],
    maintenance: [],
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch announcements
      // const announcements = await api.getAnnouncements(associationId);
      // setData({ ...data, announcements });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const QuickAction = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    color = '#007bff' 
  }: { 
    icon: string; 
    title: string; 
    subtitle: string; 
    onPress: () => void;
    color?: string;
  }) => (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Icon name={icon} size={24} color={color} />
      </View>
      <Text style={styles.quickActionTitle}>{title}</Text>
      <Text style={styles.quickActionSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={fetchData} />
      }
    >
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <Text style={styles.welcomeText}>Bun venit!</Text>
        <Text style={styles.subtitle}>Asociația de Proprietari</Text>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Acțiuni Rapide</Text>
      <View style={styles.quickActionsGrid}>
        <QuickAction
          icon="credit-card"
          title="Plăți"
          subtitle="Vezi plățile"
          onPress={() => navigation.navigate('Payments')}
          color="#28a745"
        />
        <QuickAction
          icon="wrench"
          title="Intervenții"
          subtitle="Cerere nouă"
          onPress={() => navigation.navigate('CreateMaintenance')}
          color="#ffc107"
        />
        <QuickAction
          icon="file-document"
          title="Documente"
          subtitle="Vezi documentele"
          onPress={() => navigation.navigate('Documents')}
          color="#17a2b8"
        />
        <QuickAction
          icon="calendar"
          title="Ședințe"
          subtitle="Vezi programările"
          onPress={() => navigation.navigate('Meetings')}
          color="#6f42c1"
        />
      </View>

      {/* Recent Announcements */}
      <Text style={styles.sectionTitle}>Anunțuri Recente</Text>
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Announcements')}>
        <View style={styles.cardHeader}>
          <Icon name="bullhorn" size={20} color="#007bff" />
          <Text style={styles.cardTitle}>Anunțuri</Text>
        </View>
        <Text style={styles.cardSubtitle}>Vezi toate anunțurile asociației</Text>
      </TouchableOpacity>

      {/* Outstanding Payments */}
      <Text style={styles.sectionTitle}>Plăți Restante</Text>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Icon name="alert-circle" size={20} color="#dc3545" />
          <Text style={styles.cardTitle}>Plăți Restante</Text>
        </View>
        <Text style={styles.cardAmount}>0.00 RON</Text>
        <Text style={styles.cardSubtitle}>Nu ai plăți restante</Text>
      </View>

      {/* Maintenance Requests */}
      <Text style={styles.sectionTitle}>Cereri Intervenție</Text>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Icon name="wrench" size={20} color="#ffc107" />
          <Text style={styles.cardTitle}>Stare Cereri</Text>
        </View>
        <Text style={styles.cardSubtitle}>0 cereri în așteptare</Text>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  welcomeSection: {
    backgroundColor: '#007bff',
    padding: 20,
    paddingTop: 40,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 15,
    marginTop: 20,
    marginBottom: 10,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
  },
  quickAction: {
    width: '50%',
    padding: 10,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  quickActionSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 5,
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    color: '#333',
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  cardAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#28a745',
    marginVertical: 5,
  },
  bottomPadding: {
    height: 30,
  },
});

export default DashboardScreen;
