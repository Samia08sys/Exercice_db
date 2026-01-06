import * as SQLite from 'expo-sqlite';

let db = null;

// Ouvrir la base
export const openDB = async () => {
  db = await SQLite.openDatabaseAsync('notes.db');
};

// Initialiser la table
export const initDB = async () => {
  if (!db) await openDB();
  await db.execAsync(
    `CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT
    );`
  );
};

// Ajouter une note
export const addNote = async (text) => {
  if (!db) await openDB();
  try {
    await db.runAsync(
      'INSERT INTO notes (text) VALUES (?);',
      [text]
    );
  } catch (error) {
    console.error('Erreur lors de l\'ajout:', error);
    throw error;
  }
};

// Récupérer toutes les notes
export const getNotes = async () => {
  if (!db) await openDB();
  try {
    const result = await db.getAllAsync(
      'SELECT * FROM notes;'
    );
    return result; // tableau d'objets
  } catch (error) {
    console.error('Erreur lors de la récupération:', error);
    return [];
  }
};

// Modifier une note
export const updateNote = async (id, newText) => {
  if (!db) await openDB();
  try {
    await db.runAsync(
      'UPDATE notes SET text = ? WHERE id = ?;',
      [newText, id]
    );
  } catch (error) {
    console.error('Erreur lors de la modification:', error);
    throw error;
  }
};

// Supprimer une note
export const deleteNote = async (id) => {
  if (!db) await openDB();
  try {
    await db.runAsync(
      'DELETE FROM notes WHERE id = ?;',
      [id]
    );
  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
    throw error;
  }
};