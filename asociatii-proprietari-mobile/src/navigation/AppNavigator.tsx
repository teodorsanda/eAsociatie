import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import AssociationsScreen from '../screens/AssociationsScreen';
import ApartmentsScreen from '../screens/ApartmentsScreen';
import PaymentsScreen from '../screens/PaymentsScreen';
import AnnouncementsScreen from '../screens/AnnouncementsScreen';
import MaintenanceScreen from '../screens/MaintenanceScreen';
import MeetingsScreen from '../screens/MeetingsScreen';
import DocumentsScreen from '../screens/DocumentsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AnnouncementDetailScreen from '../screens/AnnouncementDetailScreen';
import PaymentDetailScreen from '../screens/PaymentDetailScreen';
import MaintenanceDetailScreen from '../screens/MaintenanceDetailScreen';
import CreateMaintenanceScreen from '../screens/CreateMaintenanceScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack Navigator
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

// Main Tab Navigator
const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: string = 'home';
        
        switch (route.name) {
          case 'Dashboard':
            iconName = focused ? 'view-dashboard' : 'view-dashboard-outline';
            break;
          case 'Associations':
            iconName = focused ? 'office-building' : 'office-building-outline';
            break;
          case 'Payments':
            iconName = focused ? 'credit-card' : 'credit-card-outline';
            break;
          case 'Maintenance':
            iconName = focused ? 'wrench' : 'wrench-outline';
            break;
          case 'Profile':
            iconName = focused ? 'account' : 'account-outline';
            break;
        }
        
        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: '#007bff',
      tabBarInactiveTintColor: 'gray',
      headerStyle: { backgroundColor: '#007bff' },
      headerTintColor: 'white',
    })}
  >
    <Tab.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Acasă' }} />
    <Tab.Screen name="Associations" component={AssociationsScreen} options={{ title: 'Asociații' }} />
    <Tab.Screen name="Payments" component={PaymentsScreen} options={{ title: 'Plăți' }} />
    <Tab.Screen name="Maintenance" component={MaintenanceScreen} options={{ title: 'Intervenții' }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profil' }} />
  </Tab.Navigator>
);

// Main Stack Navigator
const MainStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
    <Stack.Screen name="AnnouncementDetail" component={AnnouncementDetailScreen} options={{ title: 'Anunț' }} />
    <Stack.Screen name="PaymentDetail" component={PaymentDetailScreen} options={{ title: 'Detalii Plată' }} />
    <Stack.Screen name="MaintenanceDetail" component={MaintenanceDetailScreen} options={{ title: 'Cerere Intervenție' }} />
    <Stack.Screen name="CreateMaintenance" component={CreateMaintenanceScreen} options={{ title: 'Cerere Nouă' }} />
    <Stack.Screen name="Apartments" component={ApartmentsScreen} options={{ title: 'Apartamente' }} />
    <Stack.Screen name="Announcements" component={AnnouncementsScreen} options={{ title: 'Anunțuri' }} />
    <Stack.Screen name="Meetings" component={MeetingsScreen} options={{ title: 'Ședințe' }} />
    <Stack.Screen name="Documents" component={DocumentsScreen} options={{ title: 'Documente' }} />
  </Stack.Navigator>
);

// Root Navigator
const AppNavigator = () => {
  // TODO: Replace with actual auth state
  const isAuthenticated = false;

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default AppNavigator;
