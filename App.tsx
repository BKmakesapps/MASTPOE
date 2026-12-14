import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  StyleSheet,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';

// ---------- Types ----------

interface Dish {
  id: string;
  name: string;
  description: string;
  course: string;
  price: number;
}

interface FormErrors {
  name?: string;
  description?: string;
  course?: string;
  price?: string;
}

interface DishStats {
  total: number;
  average: number;
  counts: Record<string, number>;
}

// ---------- Constants and helper functions ----------

const COURSES: string[] = ['Starter', 'Main Course', 'Dessert'];

// Checks the form fields and returns an object of error messages.
// An empty object means the dish is valid.
function validateDish(name: string, description: string, course: string, price: string): FormErrors {
  const errors: FormErrors = {};
  const priceNumber = parseFloat(price);

  if (!name.trim()) errors.name = 'Please enter the dish name.';
  if (!description.trim()) errors.description = 'Please enter a description.';
  if (!course) errors.course = 'Please choose a course.';
  if (isNaN(priceNumber) || priceNumber <= 0) errors.price = 'Enter a price greater than 0.';

  return errors;
}

// Works out the numbers shown on the statistics card
function getStats(dishes: Dish[]): DishStats {
  const total = dishes.length;
  const sum = dishes.reduce((running, dish) => running + dish.price, 0);
  const average = total > 0 ? sum / total : 0;

  // Count how many dishes are in each course
  const counts: Record<string, number> = {};
  COURSES.forEach((course) => {
    counts[course] = dishes.filter((dish) => dish.course === course).length;
  });

  return { total, average, counts };
}

// ---------- Reusable components ----------

// Green title bar used at the top of every screen
function Header({ title }: { title: string }) {
  return <Text style={styles.header}>{title}</Text>;
}

// Shows the menu overview (total, average price, dishes per course)
function StatsCard({ dishes }: { dishes: Dish[] }) {
  const { total, average, counts } = getStats(dishes);

  return (
    <View style={styles.statsCard}>
      <Text style={styles.statsTitle}>Menu Overview</Text>
      <Text style={styles.statsText}>
        Total dishes: {total}   |   Average price: R{average.toFixed(2)}
      </Text>
      <Text style={styles.statsText}>
        Starters: {counts['Starter']}   Mains: {counts['Main Course']}   Desserts: {counts['Dessert']}
      </Text>
    </View>
  );
}

// One dish in the list, with Edit and Delete buttons
function DishCard({
  dish,
  onEdit,
  onDelete,
}: {
  dish: Dish;
  onEdit: (dish: Dish) => void;
  onDelete: (dish: Dish) => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <Text style={styles.dishName}>{dish.name}</Text>
        <Text style={styles.dishPrice}>R{dish.price.toFixed(2)}</Text>
      </View>
      <Text style={styles.dishCourse}>{dish.course}</Text>
      <Text>{dish.description}</Text>

      <View style={styles.cardButtons}>
        <TouchableOpacity style={styles.editButton} onPress={() => onEdit(dish)}>
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => onDelete(dish)}>
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Pop-up that asks the chef to confirm before a dish is deleted
function ConfirmDeleteModal({
  dish,
  onConfirm,
  onCancel,
}: {
  dish: Dish | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal transparent animationType="fade" visible={dish !== null} onRequestClose={onCancel}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalBox}>
          <Text style={styles.modalTitle}>Delete Menu Item?</Text>
          <Text style={styles.modalText}>
            Are you sure you want to delete "{dish ? dish.name : ''}"? This cannot be undone.
          </Text>
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.modalCancel} onPress={onCancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalDelete} onPress={onConfirm}>
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ---------- Screen 1: menu list with search, filter and statistics ----------

function MenuListScreen({
  dishes,
  notice,
  onAddPress,
  onEditPress,
  onDeletePress,
}: {
  dishes: Dish[];
  notice: string;
  onAddPress: () => void;
  onEditPress: (dish: Dish) => void;
  onDeletePress: (dish: Dish) => void;
}) {
  const [search, setSearch] = useState<string>('');
  const [courseFilter, setCourseFilter] = useState<string>('All');

  // Only keep dishes that match BOTH the search text and the chosen course
  const visibleDishes = dishes.filter((dish) => {
    const matchesSearch = dish.name.toLowerCase().includes(search.trim().toLowerCase());
    const matchesCourse = courseFilter === 'All' || dish.course === courseFilter;
    return matchesSearch && matchesCourse;
  });

  const filtersActive = search !== '' || courseFilter !== 'All';

  const clearFilters = () => {
    setSearch('');
    setCourseFilter('All');
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="Christoffel's Kitchen" />

      <View style={styles.topSection}>
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}

        <StatsCard dishes={dishes} />

        <TextInput
          style={styles.input}
          value={search}
          onChangeText={setSearch}
          placeholder="Search by dish name..."
        />

        {/* Course filter buttons: the selected one is highlighted */}
        <View style={styles.filterRow}>
          {['All', ...COURSES].map((course) => (
            <TouchableOpacity
              key={course}
              style={[styles.chip, courseFilter === course && styles.chipSelected]}
              onPress={() => setCourseFilter(course)}
            >
              <Text style={[styles.chipText, courseFilter === course && styles.chipTextSelected]}>
                {course === 'Main Course' ? 'Main' : course}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {filtersActive && (
          <TouchableOpacity onPress={clearFilters}>
            <Text style={styles.clearText}>Clear search and filter</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={visibleDishes}
        keyExtractor={(dish) => dish.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => <DishCard dish={item} onEdit={onEditPress} onDelete={onDeletePress} />}
        // Different message depending on why the list is empty
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {dishes.length === 0
              ? 'No menu items yet. Tap the button below to add one.'
              : 'No dishes match your search or filter.'}
          </Text>
        }
      />

      <TouchableOpacity style={styles.button} onPress={onAddPress}>
        <Text style={styles.buttonText}>+ Add Menu Item</Text>
      </TouchableOpacity>
    </View>
  );
}

// ---------- Screen 2: one form used for adding AND editing ----------

function DishFormScreen({
  dishToEdit,
  onSave,
  onCancel,
}: {
  dishToEdit: Dish | null;
  onSave: (dish: Dish) => void;
  onCancel: () => void;
}) {
  const isEditing = dishToEdit !== null;

  // When editing, start with the dish's current details; otherwise start empty
  const [name, setName] = useState<string>(dishToEdit ? dishToEdit.name : '');
  const [description, setDescription] = useState<string>(dishToEdit ? dishToEdit.description : '');
  const [course, setCourse] = useState<string>(dishToEdit ? dishToEdit.course : '');
  const [price, setPrice] = useState<string>(dishToEdit ? String(dishToEdit.price) : '');
  const [errors, setErrors] = useState<FormErrors>({});

  const handleSave = () => {
    const foundErrors = validateDish(name, description, course, price);
    setErrors(foundErrors);

    // Stop if anything is invalid; the error messages are now showing
    if (Object.keys(foundErrors).length > 0) return;

    onSave({
      // Keep the same id when editing so we replace the right dish
      id: dishToEdit ? dishToEdit.id : Date.now().toString(),
      name: name.trim(),
      description: description.trim(),
      course: course,
      price: parseFloat(price),
    });
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title={isEditing ? 'Edit Menu Item' : 'Add Menu Item'} />

      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Dish Name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Butternut Soup" />
        {errors.name && <Text style={styles.error}>{errors.name}</Text>}

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          placeholder="What is in the dish?"
        />
        {errors.description && <Text style={styles.error}>{errors.description}</Text>}

        <Text style={styles.label}>Course</Text>
        <View style={styles.input}>
          <Picker selectedValue={course} onValueChange={(value: string) => setCourse(value)}>
            <Picker.Item label="Choose a course..." value="" />
            {COURSES.map((item) => (
              <Picker.Item key={item} label={item} value={item} />
            ))}
          </Picker>
        </View>
        {errors.course && <Text style={styles.error}>{errors.course}</Text>}

        <Text style={styles.label}>Price (R)</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          placeholder="e.g. 85.00"
          keyboardType="numeric"
        />
        {errors.price && <Text style={styles.error}>{errors.price}</Text>}

        <TouchableOpacity style={[styles.button, { marginTop: 24, marginHorizontal: 0 }]} onPress={handleSave}>
          <Text style={styles.buttonText}>{isEditing ? 'Update Menu Item' : 'Save Menu Item'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

// ---------- Main app: holds the data and switches between screens ----------

const App: React.FC = () => {
  const [screen, setScreen] = useState<'list' | 'form'>('list');
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [dishToEdit, setDishToEdit] = useState<Dish | null>(null); // null means we are adding
  const [dishToDelete, setDishToDelete] = useState<Dish | null>(null);
  const [notice, setNotice] = useState<string>('');

  const openAddForm = () => {
    setDishToEdit(null);
    setNotice('');
    setScreen('form');
  };

  const openEditForm = (dish: Dish) => {
    setDishToEdit(dish);
    setNotice('');
    setScreen('form');
  };

  // Called by the form for both new and edited dishes
  const handleSaveDish = (savedDish: Dish) => {
    if (dishToEdit) {
      // Replace the old version of the dish with the updated one
      setDishes(dishes.map((dish) => (dish.id === savedDish.id ? savedDish : dish)));
      setNotice(savedDish.name + ' was updated.');
    } else {
      setDishes([...dishes, savedDish]);
      setNotice(savedDish.name + ' was added to the menu.');
    }
    setScreen('list');
  };

  const confirmDelete = () => {
    if (!dishToDelete) return;
    setDishes(dishes.filter((dish) => dish.id !== dishToDelete.id));
    setNotice(dishToDelete.name + ' was deleted.');
    setDishToDelete(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      {screen === 'list' ? (
        <MenuListScreen
          dishes={dishes}
          notice={notice}
          onAddPress={openAddForm}
          onEditPress={openEditForm}
          onDeletePress={setDishToDelete}
        />
      ) : (
        <DishFormScreen dishToEdit={dishToEdit} onSave={handleSaveDish} onCancel={() => setScreen('list')} />
      )}

      <ConfirmDeleteModal dish={dishToDelete} onConfirm={confirmDelete} onCancel={() => setDishToDelete(null)} />
    </SafeAreaView>
  );
};

// ---------- Styles ----------

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f1e8' },
  header: {
    backgroundColor: '#1f4d3a',
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 18,
  },

  // Top section of the list screen
  topSection: { paddingHorizontal: 16, paddingTop: 12 },
  notice: {
    backgroundColor: '#e4f1e5',
    color: '#1b5e20',
    fontWeight: '600',
    padding: 10,
    borderRadius: 6,
    marginBottom: 10,
  },
  statsCard: {
    backgroundColor: '#fff4d6',
    borderColor: '#c9a227',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  statsTitle: { fontWeight: 'bold', marginBottom: 4 },
  statsText: { fontSize: 13, marginTop: 2 },
  filterRow: { flexDirection: 'row', marginTop: 10 },
  chip: {
    borderWidth: 1,
    borderColor: '#1f4d3a',
    borderRadius: 16,
    paddingVertical: 5,
    paddingHorizontal: 12,
    marginRight: 8,
  },
  chipSelected: { backgroundColor: '#1f4d3a' },
  chipText: { color: '#1f4d3a' },
  chipTextSelected: { color: 'white', fontWeight: 'bold' },
  clearText: { color: '#b3261e', marginTop: 8, fontWeight: '600' },
  emptyText: { textAlign: 'center', color: '#666', marginTop: 30 },

  // Dish cards
  card: { backgroundColor: 'white', borderRadius: 10, padding: 14, marginBottom: 12, elevation: 2 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dishName: { fontSize: 17, fontWeight: 'bold', flex: 1 },
  dishPrice: { fontSize: 17, fontWeight: 'bold', color: '#1f4d3a' },
  dishCourse: { color: '#b08a10', fontWeight: 'bold', marginVertical: 4 },
  cardButtons: { flexDirection: 'row', marginTop: 10 },
  editButton: { borderWidth: 1, borderColor: '#1f4d3a', borderRadius: 6, paddingVertical: 5, paddingHorizontal: 16, marginRight: 8 },
  editText: { color: '#1f4d3a', fontWeight: '600' },
  deleteButton: { borderWidth: 1, borderColor: '#b3261e', borderRadius: 6, paddingVertical: 5, paddingHorizontal: 16 },
  deleteText: { color: '#b3261e', fontWeight: '600' },

  // Form
  label: { fontSize: 14, fontWeight: '600', marginTop: 14, marginBottom: 6 },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#c9cfc3',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
  },
  error: { color: '#b3261e', marginTop: 4 },

  // Buttons
  button: { backgroundColor: '#1f4d3a', padding: 14, borderRadius: 8, alignItems: 'center', margin: 16 },
  buttonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  cancelButton: { padding: 12, alignItems: 'center', marginTop: 10 },
  cancelText: { color: '#1f4d3a', fontSize: 16 },

  // Delete confirmation pop-up
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 30 },
  modalBox: { backgroundColor: 'white', borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  modalText: { fontSize: 15, marginBottom: 20 },
  modalButtons: { flexDirection: 'row', justifyContent: 'flex-end' },
  modalCancel: { padding: 10, marginRight: 10 },
  modalDelete: { backgroundColor: '#b3261e', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
});

export default App;
