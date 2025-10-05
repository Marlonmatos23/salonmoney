import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut 
} from "firebase/auth";
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  getDocs, 
  addDoc 
} from "firebase/firestore";
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from "firebase/storage";

// Configuração do Firebase (substitua pelas suas credenciais)
const firebaseConfig = {
  apiKey: "AIzaSyCeMtzc2V-Ia5SJovClxL7FTKv4n4MmHFw",
  authDomain: "agenda-facil-app-8c55d.firebaseapp.com",
  projectId: "agenda-facil-app-8c55d",
  storageBucket: "agenda-facil-app-8c55d.appspot.com",
  messagingSenderId: "805563572393",
  appId: "1:805563572393:web:0efca045d747f12e1a89b8"
};

// Inicializando o Firebase
const app = initializeApp(firebaseConfig);

// Authentication
const auth = getAuth(app);

// Firestore
const db = getFirestore(app);

// Storage
const storage = getStorage(app);

// -----------------------------
// Funções auxiliares
// -----------------------------

// Salvar UID do dono do salão
const saveOwnerUid = async (userUid, salonId) => {
  try {
    const salonRef = doc(db, "salons", salonId);
    await setDoc(salonRef, { ownerUid: userUid }, { merge: true });
    console.log("UID do dono registrado com sucesso.");
  } catch (error) {
    console.error("Erro ao salvar UID do dono:", error);
  }
};

// Obter UID do dono do Firestore
const getOwnerUid = async (salonId) => {
  const salonRef = doc(db, "salons", salonId);
  const docSnap = await getDoc(salonRef);
  if (docSnap.exists()) {
    return docSnap.data().ownerUid;
  } else {
    console.log("Salão não encontrado.");
    return null;
  }
};

// Upload de arquivo para Storage e retorna URL
const uploadFile = async (file, path) => {
  try {
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (err) {
    console.error("Erro ao fazer upload do arquivo:", err);
    return null;
  }
};

// Adicionar documento no Firestore
const addDocument = async (collectionPath, data) => {
  try {
    const docRef = await addDoc(collection(db, collectionPath), data);
    return docRef.id;
  } catch (err) {
    console.error("Erro ao adicionar documento:", err);
    return null;
  }
};

// Obter documentos de uma coleção
const getCollectionDocs = async (collectionPath) => {
  try {
    const snapshot = await getDocs(collection(db, collectionPath));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.error("Erro ao obter documentos:", err);
    return [];
  }
};

export { 
  auth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  db, 
  storage, 
  ref, 
  uploadBytes, 
  getDownloadURL,
  saveOwnerUid, 
  getOwnerUid,
  uploadFile,
  addDocument,
  getCollectionDocs
};
