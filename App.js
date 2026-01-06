import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  Button, 
  StyleSheet, 
  ScrollView, 
  TextInput, 
  Alert,
  TouchableOpacity 
} from 'react-native';
import { initDB, getNotes, addNote, updateNote, deleteNote } from './databases/database.js';

export default function NotesScreen() {
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState('');
  const [selectedNote, setSelectedNote] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // Initialisation au montage du composant
  useEffect(() => {
    (async () => {
      await initDB();
      const data = await getNotes();
      setNotes(data);
    })();
  }, []);

  // Fonction pour rafraîchir les notes
  const refreshNotes = async () => {
    const data = await getNotes();
    setNotes(data);
  };

  // Ajouter une nouvelle note
  const handleAddNote = async () => {
    if (!noteText.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer du texte');
      return;
    }
    await addNote(noteText);
    setNoteText('');
    await refreshNotes();
    Alert.alert('Succès', 'Note ajoutée avec succès');
  };

  // Sélectionner une note pour modification
  const handleSelectNote = (note) => {
    setSelectedNote(note);
    setNoteText(note.text);
    setIsEditing(true);
  };

  // Modifier la note sélectionnée
  const handleUpdateNote = async () => {
    if (!noteText.trim()) {
      Alert.alert('Erreur', 'Le texte ne peut pas être vide');
      return;
    }
    if (!selectedNote) {
      Alert.alert('Erreur', 'Aucune note sélectionnée');
      return;
    }
    
    await updateNote(selectedNote.id, noteText);
    setNoteText('');
    setSelectedNote(null);
    setIsEditing(false);
    await refreshNotes();
    Alert.alert('Succès', 'Note modifiée avec succès');
  };

  // Supprimer la note sélectionnée
  const handleDeleteNote = async (note) => {
    Alert.alert(
      'Confirmation',
      `Voulez-vous vraiment supprimer cette note ?\n\n"${note.text}"`,
      [
        {
          text: 'Annuler',
          style: 'cancel'
        },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteNote(note.id);
            
            // Si la note supprimée était sélectionnée, réinitialiser
            if (selectedNote && selectedNote.id === note.id) {
              setSelectedNote(null);
              setNoteText('');
              setIsEditing(false);
            }
            
            await refreshNotes();
            Alert.alert('Succès', 'Note supprimée avec succès');
          }
        }
      ]
    );
  };

  // Annuler la modification
  const handleCancel = () => {
    setNoteText('');
    setSelectedNote(null);
    setIsEditing(false);
  };

  return (
    <View style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📝 Mes Notes</Text>
        <Text style={styles.headerSubtitle}>
          {notes.length} note{notes.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Formulaire de saisie/modification */}
      <View style={styles.inputContainer}>
        {isEditing && (
          <View style={styles.editingBanner}>
            <Text style={styles.editingText}>
              ✏️ Modification de la note #{selectedNote.id}
            </Text>
          </View>
        )}
        
        <TextInput
          style={styles.input}
          placeholder={isEditing ? "Modifier la note..." : "Entrez une nouvelle note..."}
          value={noteText}
          onChangeText={setNoteText}
          multiline
        />
        
        <View style={styles.buttonContainer}>
          {isEditing ? (
            <>
              <View style={styles.buttonWrapper}>
                <Button 
                  title="💾 Enregistrer" 
                  onPress={handleUpdateNote}
                  color="#4CAF50"
                />
              </View>
              <View style={styles.buttonWrapper}>
                <Button 
                  title="❌ Annuler" 
                  onPress={handleCancel}
                  color="#9E9E9E"
                />
              </View>
            </>
          ) : (
            <View style={styles.buttonWrapper}>
              <Button 
                title="➕ Ajouter une note" 
                onPress={handleAddNote}
                color="#6200EA"
              />
            </View>
          )}
        </View>
      </View>

      {/* Liste des notes */}
      <ScrollView style={styles.notesContainer}>
        <Text style={styles.sectionTitle}>Liste des notes :</Text>
        
        {notes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>Aucune note pour le moment</Text>
            <Text style={styles.emptySubtext}>Ajoutez votre première note ci-dessus</Text>
          </View>
        ) : (
          notes.map(note => (
            <TouchableOpacity
              key={note.id}
              style={[
                styles.noteItem,
                selectedNote && selectedNote.id === note.id && styles.noteItemSelected
              ]}
              onPress={() => handleSelectNote(note)}
              activeOpacity={0.7}
            >
              <View style={styles.noteContent}>
                <View style={styles.noteHeader}>
                  <Text style={styles.noteId}>#{note.id}</Text>
                  {selectedNote && selectedNote.id === note.id && (
                    <View style={styles.selectedBadge}>
                      <Text style={styles.selectedBadgeText}>Sélectionné</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.noteText}>{note.text}</Text>
              </View>
              
              <View style={styles.noteActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleSelectNote(note)}
                >
                  <Text style={styles.actionButtonText}>✏️</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleDeleteNote(note)}
                >
                  <Text style={styles.actionButtonText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Instructions */}
      <View style={styles.instructionsContainer}>
        <Text style={styles.instructionsText}>
          💡 Astuce : Cliquez sur une note pour la modifier
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#6200EA',
    padding: 20,
    paddingTop: 50,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    marginTop: 5,
    opacity: 0.9,
  },
  inputContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  editingBanner: {
    backgroundColor: '#FFF3E0',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  editingText: {
    color: '#E65100',
    fontWeight: 'bold',
    fontSize: 14,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  buttonWrapper: {
    flex: 1,
  },
  notesContainer: {
    flex: 1,
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 18,
    fontWeight: '600',
  },
  emptySubtext: {
    textAlign: 'center',
    color: '#bbb',
    fontSize: 14,
    marginTop: 5,
  },
  noteItem: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#6200EA',
  },
  noteItemSelected: {
    borderLeftColor: '#FF9800',
    backgroundColor: '#FFF8E1',
  },
  noteContent: {
    flex: 1,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  noteId: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6200EA',
    marginRight: 10,
  },
  selectedBadge: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  selectedBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  noteText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  noteActions: {
    flexDirection: 'row',
    gap: 5,
    marginLeft: 10,
  },
  actionButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  deleteButton: {
    backgroundColor: '#FFEBEE',
  },
  actionButtonText: {
    fontSize: 20,
  },
  instructionsContainer: {
    backgroundColor: '#E8EAF6',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  instructionsText: {
    textAlign: 'center',
    color: '#5E35B1',
    fontSize: 13,
  },
});