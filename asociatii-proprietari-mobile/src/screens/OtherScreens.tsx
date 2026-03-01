import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ApartmentsScreen = () => <View style={styles.c}><Text>Apartments</Text></View>;
const PaymentsScreen = () => <View style={styles.c}><Text>Payments</Text></View>;
const AnnouncementsScreen = () => <View style={styles.c}><Text>Announcements</Text></View>;
const MaintenanceScreen = () => <View style={styles.c}><Text>Maintenance</Text></View>;
const MeetingsScreen = () => <View style={styles.c}><Text>Meetings</Text></View>;
const DocumentsScreen = () => <View style={styles.c}><Text>Documents</Text></View>;
const ProfileScreen = () => <View style={styles.c}><Text>Profile</Text></View>;
const AnnouncementDetailScreen = () => <View style={styles.c}><Text>Announcement Detail</Text></View>;
const PaymentDetailScreen = () => <View style={styles.c}><Text>Payment Detail</Text></View>;
const MaintenanceDetailScreen = () => <View style={styles.c}><Text>Maintenance Detail</Text></View>;
const CreateMaintenanceScreen = () => <View style={styles.c}><Text>Create Maintenance</Text></View>;

const styles = StyleSheet.create({ c: { flex: 1, justifyContent: 'center', alignItems: 'center' } });

export { ApartmentsScreen, PaymentsScreen, AnnouncementsScreen, MaintenanceScreen, MeetingsScreen, DocumentsScreen, ProfileScreen, AnnouncementDetailScreen, PaymentDetailScreen, MaintenanceDetailScreen, CreateMaintenanceScreen };
