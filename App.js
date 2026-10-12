import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

const COURSES = ['Starter', 'Main Course', 'Dessert'];

// ---------- Reusable pieces ----------
function Header({ title }) {
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{title}</Text>
    </View>
  );
}

function MenuItemCard({ item }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardName}>{item.name}</Text>
        <Text style={styles.cardPrice}>R{item.price.toFixed(2)}</Text>
      </View>
      <Text style={styles.cardCourse}>{item.course}</Text>
      <Text style={styles.cardDescription}>{item.description}</Text>
    </View>
  );
}

// ---------- Home screen: shows the list ----------
function HomeScreen({ items, message, onAdd }) {
  return (
    <View style={{ flex: 1 }}>
      <Header title="Chef's Menu Manager" />
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MenuItemCard item={item} />}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          message ? (
            <View style={styles.successBox}>
              <Text style={styles.successText}>{message}</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No menu items yet. Tap "Add Menu Item" to add your first dish.
          </Text>
        }
      />
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.primaryButton} onPress={onAdd}>
          <Text style={styles.primaryButtonText}>+  Add Menu Item</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ---------- Add screen: shows the form ----------
function AddScreen({ onSave, onCancel }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [course, setCourse] = useState('');
  const [price, setPrice] = useState('');
  const [errors, setErrors] = useState({});

  const handleSave = () => {
    const newErrors = {};
    const priceNumber = parseFloat(price.replace(',', '.'));

    if (!name.trim()) newErrors.name = 'Dish name is required.';
    if (!description.trim()) newErrors.description = 'Description is required.';
    if (!course) newErrors.course = 'Please select a course.';
    if (!price.trim()) newErrors.price = 'Price is required.';
    else if (isNaN(priceNumber) || priceNumber <= 0)
      newErrors.price = 'Enter a valid price greater than 0.';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    onSave({
      id: Date.now().toString(),
      name: name.trim(),
      description: description.trim(),
      course,
      price: priceNumber,
    });
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="Add Menu Item" />
      <ScrollView contentContainerStyle={styles.formContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Dish Name</Text>
        <TextInput
          style={[styles.input, errors.name && styles.inputError]}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Chicken Lasagna"
        />
        {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.multiline, errors.description && styles.inputError]}
          value={description}
          onChangeText={setDescription}
          placeholder="Short description of the dish"
          multiline
        />
        {errors.description ? <Text style={styles.errorText}>{errors.description}</Text> : null}

        <Text style={styles.label}>Course</Text>
        <View style={[styles.pickerBox, errors.course && styles.inputError]}>
          <Picker selectedValue={course} onValueChange={setCourse}>
            <Picker.Item label="Select a course..." value="" />
            {COURSES.map((c) => (
              <Picker.Item key={c} label={c} value={c} />
            ))}
          </Picker>
        </View>
        {errors.course ? <Text style={styles.errorText}>{errors.course}</Text> : null}

        <Text style={styles.label}>Price (R)</Text>
        <TextInput
          style={[styles.input, errors.price && styles.inputError]}
          value={price}
          onChangeText={setPrice}
          placeholder="e.g. 120.00"
          keyboardType="numeric"
        />
        {errors.price ? <Text style={styles.errorText}>{errors.price}</Text> : null}

        <TouchableOpacity style={[styles.primaryButton, { marginTop: 24 }]} onPress={handleSave}>
          <Text style={styles.primaryButtonText}>Save Menu Item</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={onCancel}>
          <Text style={styles.secondaryButtonText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// ---------- Main app: switches between screens ----------
export default function App() {
  const [screen, setScreen] = useState('home');
  const [menuItems, setMenuItems] = useState([]);
  const [message, setMessage] = useState('');

  const handleSave = (item) => {
    setMenuItems([...menuItems, item]);
    setMessage(`"${item.name}" was added to the menu.`);
    setScreen('home');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#7a1f2b" />
      {screen === 'home' ? (
        <HomeScreen
          items={menuItems}
          message={message}
          onAdd={() => {
            setMessage('');
            setScreen('add');
          }}
        />
      ) : (
        <AddScreen onSave={handleSave} onCancel={() => setScreen('home')} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#faf6f1' },
  header: { backgroundColor: '#7a1f2b', paddingVertical: 18, paddingHorizontal: 16 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  listContent: { padding: 16, paddingBottom: 24 },
  formContent: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: '600', color: '#3b2a2a', marginTop: 14, marginBottom: 6 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cfc6bd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  multiline: { minHeight: 70, textAlignVertical: 'top' },
  pickerBox: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cfc6bd', borderRadius: 8 },
  inputError: { borderColor: '#c62828' },
  errorText: { color: '#c62828', fontSize: 13, marginTop: 4 },
  successBox: { backgroundColor: '#e3f4e6', borderRadius: 8, padding: 12, marginBottom: 12 },
  successText: { color: '#1b5e20', fontWeight: '600' },
  bottomBar: { padding: 16, backgroundColor: '#faf6f1' },
  primaryButton: { backgroundColor: '#7a1f2b', paddingVertical: 14, borderRadius: 8, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  secondaryButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#7a1f2b',
  },
  secondaryButtonText: { color: '#7a1f2b', fontSize: 16, fontWeight: '600' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 12, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  cardName: { fontSize: 17, fontWeight: '700', color: '#3b2a2a', flex: 1 },
  cardPrice: { fontSize: 17, fontWeight: '700', color: '#7a1f2b' },
  cardCourse: { fontSize: 13, color: '#8a6d3b', marginVertical: 4, fontWeight: '600' },
  cardDescription: { fontSize: 14, color: '#555' },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 30, fontSize: 15 },
});
