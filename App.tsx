import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { C } from './src/theme/tokens';
import { migrateDbIfNeeded } from './src/db/schema';
import { NotesProvider, useNotes } from './src/state/NotesStore';
import { HomeScreen } from './src/screens/HomeScreen';
import { EditorScreen } from './src/screens/EditorScreen';

function Root() {
  const { notes, ready, createNote, updateNote, deleteNote } = useNotes();
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = notes.find((n) => n.id === editingId) ?? null;

  if (!ready) return <LoadingView />;

  if (editing) {
    return (
      <EditorScreen
        note={editing}
        onChange={updateNote}
        onClose={() => setEditingId(null)}
        onDelete={() => {
          deleteNote(editing.id);
          setEditingId(null);
        }}
      />
    );
  }

  return (
    <HomeScreen
      notes={notes}
      onOpen={setEditingId}
      onCreateBook={() => setEditingId(createNote('book').id)}
      onCreateConcept={() => setEditingId(createNote('concept').id)}
    />
  );
}

function LoadingView() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={C.aijiro} />
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    ShipporiMincho_400Regular: require('./assets/fonts/ShipporiMincho-Regular.ttf'),
  });

  if (!fontsLoaded) return <LoadingView />;

  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="bookgraph.db" onInit={migrateDbIfNeeded}>
        <NotesProvider>
          <StatusBar style="light" />
          <Root />
        </NotesProvider>
      </SQLiteProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.koiai,
  },
});
