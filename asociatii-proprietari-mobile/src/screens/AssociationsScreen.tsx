import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';

const AssociationsScreen = ({ navigation }: any) => {
  const associations = [
    { id: '1', name: 'Asociația Proprietarilor Bloc A', address: 'Str. Example Nr. 1' },
  ];

  return (
    <View style={styles.container}>
      <FlatList
        data={associations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card}>
            <Text style={styles.title}>{item.name}</Text>
            <Text style={styles.subtitle}>{item.address}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  card: { backgroundColor: '#fff', margin: 10, padding: 15, borderRadius: 10 },
  title: { fontSize: 16, fontWeight: 'bold' },
  subtitle: { color: '#666', marginTop: 5 },
});

export default AssociationsScreen;
