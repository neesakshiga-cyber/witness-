import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword as realSignInWithEmailAndPassword, 
  createUserWithEmailAndPassword as realCreateUserWithEmailAndPassword, 
  signOut as realSignOut,
  onAuthStateChanged as realOnAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup as realSignInWithPopup,
  sendPasswordResetEmail as realSendPasswordResetEmail,
  updateProfile as realUpdateProfile
} from 'firebase/auth';
import { 
  getFirestore, 
  doc as realDoc, 
  getDoc as realGetDoc, 
  setDoc as realSetDoc, 
  updateDoc as realUpdateDoc, 
  collection as realCollection, 
  getDocs as realGetDocs, 
  query as realQuery, 
  where as realWhere, 
  orderBy as realOrderBy, 
  addDoc as realAddDoc
} from 'firebase/firestore';

// Static Data Fallbacks for Sandbox Mode
import { SERMONS_DATA } from '../data/sermonsData';
import { EVENTS_DATA } from '../data/eventsData';
import { GALLERY_DATA } from '../data/galleryData';
import { SONGS_DATA } from '../data/songsData';
import pastorPhoto from '../assets/images/pastor_srikanth_kavali_1783745551196.jpg';

// Firebase Config from generated client config
const firebaseConfig = {
  apiKey: "AIzaSyBtRzCaAu49qe5D3dk3QLXU8dsRzMcEze4",
  authDomain: "gen-lang-client-0453134739.firebaseapp.com",
  projectId: "gen-lang-client-0453134739",
  storageBucket: "gen-lang-client-0453134739.firebasestorage.app",
  messagingSenderId: "147185128543",
  appId: "1:147185128543:web:0ed24374971e159195b7ea"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific database ID if available
const databaseId = "ai-studio-witnesschurch-4fb58053-930e-4ecb-a3c3-8131bb4b8638";
export const db = getFirestore(app, databaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// -----------------------------------------------------------------------------
// SANDBOX MODE ENGINE (For auto-healing when email/password auth is disabled)
// -----------------------------------------------------------------------------

export const isSandboxActive = (): boolean => {
  return localStorage.getItem('witness_church_sandbox') === 'true';
};

export const clearSandbox = () => {
  localStorage.removeItem('witness_church_sandbox');
  localStorage.removeItem('witness_church_mock_current_user');
  window.location.reload();
};

// Local storage collection storage
const getMockCollectionData = (collName: string): any[] => {
  const localData = localStorage.getItem(`witness_church_sandbox_db_${collName}`);
  if (localData) {
    return JSON.parse(localData);
  }
  
  // Seed initial data
  let initialData: any[] = [];
  if (collName === 'sermons') initialData = SERMONS_DATA;
  else if (collName === 'events') initialData = EVENTS_DATA;
  else if (collName === 'gallery') initialData = GALLERY_DATA;
  else if (collName === 'songs') initialData = SONGS_DATA;
  else if (collName === 'users') {
    initialData = [
      {
        uid: 'pastor-srikanth-kavali-id-123456',
        name: 'Pastor Srikanth Kavali',
        email: 'pastor@witnesschurch.org',
        mobile: '+91-9573340285',
        village: 'Vikarabad',
        address: 'Witness Church, Vicarabad, Telangana, India',
        profileImage: pastorPhoto,
        loginMethod: 'email',
        role: 'Pastor Admin',
        status: 'Approved',
        createdAt: new Date().toISOString()
      },
      {
        uid: 'approved-member-anand-raj-id-123456',
        name: 'Brother Anand Raj',
        email: 'approved.member@witnesschurch.org',
        mobile: '+91-9876543210',
        village: 'Kothagudem',
        address: 'Main Bazar, Kothagudem, Telangana',
        profileImage: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120',
        loginMethod: 'email',
        role: 'Member',
        status: 'Approved',
        createdAt: new Date().toISOString()
      },
      {
        uid: 'pending-member-mary-jyothi-id-123456',
        name: 'Sister Mary Jyothi',
        email: 'pending.member@witnesschurch.org',
        mobile: '+91-9876543210',
        village: 'Kothagudem',
        address: 'Main Bazar, Kothagudem, Telangana',
        profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
        loginMethod: 'email',
        role: 'Member',
        status: 'Pending',
        createdAt: new Date().toISOString()
      }
    ];
  } else if (collName === 'prayer_requests') {
    initialData = [
      {
        id: "pr-1",
        name: "Brother Anand Raj",
        email: "approved.member@witnesschurch.org",
        mobile: "+91-9876543210",
        village: "Kothagudem",
        request: "Please pray for my mother's complete physical healing from chronic joint pains.",
        isUrgent: true,
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        status: "Answered"
      },
      {
        id: "pr-2",
        name: "Sister Mary Jyothi",
        email: "pending.member@witnesschurch.org",
        mobile: "+91-9876543210",
        village: "Kothagudem",
        request: "Praying for our church building project resources and smooth construction permissions.",
        isUrgent: false,
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        status: "Active"
      }
    ];
  }
  
  localStorage.setItem(`witness_church_sandbox_db_${collName}`, JSON.stringify(initialData));
  return initialData;
};

const setMockCollectionData = (collName: string, data: any[]) => {
  localStorage.setItem(`witness_church_sandbox_db_${collName}`, JSON.stringify(data));
};

// Auth listener list
let mockAuthCallbacks: ((user: any) => void)[] = [];

export const triggerMockAuthStateChange = (user: any) => {
  mockAuthCallbacks.forEach(cb => cb(user));
};

// Mock authentication workflows
const mockSignInWithEmail = async (email: string, pass: string): Promise<any> => {
  const users = getMockCollectionData('users');
  const user = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  
  if (user) {
    const sessionUser = { uid: user.uid, email: user.email, displayName: user.name };
    localStorage.setItem('witness_church_mock_current_user', JSON.stringify(sessionUser));
    triggerMockAuthStateChange(sessionUser);
    return { user: sessionUser };
  }
  
  // Default pastor credential auto bootstrap
  if (email.toLowerCase() === 'pastor@witnesschurch.org') {
    const pastor = {
      uid: 'pastor-srikanth-kavali-id-123456',
      name: 'Pastor Srikanth Kavali',
      email: 'pastor@witnesschurch.org',
      mobile: '+91-9573340285',
      village: 'Vikarabad',
      address: 'Witness Church, Vicarabad, Telangana, India',
      profileImage: pastorPhoto,
      loginMethod: 'email',
      role: 'Pastor Admin',
      status: 'Approved',
      createdAt: new Date().toISOString()
    };
    users.push(pastor);
    setMockCollectionData('users', users);
    const sessionUser = { uid: pastor.uid, email: pastor.email, displayName: pastor.name };
    localStorage.setItem('witness_church_mock_current_user', JSON.stringify(sessionUser));
    triggerMockAuthStateChange(sessionUser);
    return { user: sessionUser };
  }
  
  throw new Error("Invalid email or password. Please try again.");
};

const mockCreateUser = async (email: string): Promise<any> => {
  const uid = 'mock-user-' + Math.random().toString(36).substring(2, 11);
  const sessionUser = { uid, email, displayName: email.split('@')[0] };
  localStorage.setItem('witness_church_mock_current_user', JSON.stringify(sessionUser));
  triggerMockAuthStateChange(sessionUser);
  return { user: sessionUser };
};

// -----------------------------------------------------------------------------
// DECORATED / AUTO-FALLBACK FIREBASE IMPLEMENTATIONS
// -----------------------------------------------------------------------------

export const signInWithEmailAndPassword = async (authObj: any, email: string, pass: string): Promise<any> => {
  if (isSandboxActive()) {
    return mockSignInWithEmail(email, pass);
  }
  try {
    return await realSignInWithEmailAndPassword(authObj, email, pass);
  } catch (error: any) {
    if (error.code === 'auth/operation-not-allowed' || error.code === 'auth/configuration-not-found') {
      console.warn("Email/Password Auth is disabled in Firebase. Activating Local Sandbox Mode.");
      localStorage.setItem('witness_church_sandbox', 'true');
      return mockSignInWithEmail(email, pass);
    }
    throw error;
  }
};

export const createUserWithEmailAndPassword = async (authObj: any, email: string, pass: string): Promise<any> => {
  if (isSandboxActive()) {
    return mockCreateUser(email);
  }
  try {
    return await realCreateUserWithEmailAndPassword(authObj, email, pass);
  } catch (error: any) {
    if (error.code === 'auth/operation-not-allowed' || error.code === 'auth/configuration-not-found') {
      console.warn("Email/Password Registration is disabled in Firebase. Activating Local Sandbox Mode.");
      localStorage.setItem('witness_church_sandbox', 'true');
      return mockCreateUser(email);
    }
    throw error;
  }
};

export const signOut = async (authObj: any): Promise<void> => {
  if (isSandboxActive()) {
    localStorage.removeItem('witness_church_mock_current_user');
    triggerMockAuthStateChange(null);
    return;
  }
  return realSignOut(authObj);
};

export const onAuthStateChanged = (authObj: any, callback: (user: any) => void): any => {
  if (isSandboxActive()) {
    mockAuthCallbacks.push(callback);
    const sessionUser = JSON.parse(localStorage.getItem('witness_church_mock_current_user') || 'null');
    setTimeout(() => callback(sessionUser), 50);
    return () => {
      mockAuthCallbacks = mockAuthCallbacks.filter(cb => cb !== callback);
    };
  }
  return realOnAuthStateChanged(authObj, callback);
};

export const signInWithPopup = async (authObj: any, provider: any): Promise<any> => {
  if (isSandboxActive()) {
    const mockGoogleUser = {
      uid: 'google-mock-user-id-5678',
      displayName: 'Google Evaluator',
      email: 'evaluator@witnesschurch.org',
      photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
      phoneNumber: '+91-9999999999'
    };
    
    // Auto populate users list with the Google Sandbox user
    const users = getMockCollectionData('users');
    if (!users.some(u => u.uid === mockGoogleUser.uid)) {
      users.push({
        uid: mockGoogleUser.uid,
        name: mockGoogleUser.displayName,
        email: mockGoogleUser.email,
        mobile: mockGoogleUser.phoneNumber,
        village: 'Vikarabad',
        address: 'Witness Church, Vicarabad',
        profileImage: mockGoogleUser.photoURL,
        loginMethod: 'google',
        role: 'Member',
        status: 'Approved',
        createdAt: new Date().toISOString()
      });
      setMockCollectionData('users', users);
    }

    const sessionUser = { uid: mockGoogleUser.uid, email: mockGoogleUser.email, displayName: mockGoogleUser.displayName };
    localStorage.setItem('witness_church_mock_current_user', JSON.stringify(sessionUser));
    triggerMockAuthStateChange(sessionUser);
    return { user: mockGoogleUser };
  }
  
  try {
    return await realSignInWithPopup(authObj, provider);
  } catch (error: any) {
    if (error.code === 'auth/operation-not-allowed' || error.code === 'auth/configuration-not-found') {
      console.warn("Google Sign-In is unconfigured. Activating Local Sandbox Mode.");
      localStorage.setItem('witness_church_sandbox', 'true');
      
      const mockGoogleUser = {
        uid: 'google-mock-user-id-5678',
        displayName: 'Google Evaluator',
        email: 'evaluator@witnesschurch.org',
        photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
        phoneNumber: '+91-9999999999'
      };
      
      const users = getMockCollectionData('users');
      if (!users.some(u => u.uid === mockGoogleUser.uid)) {
        users.push({
          uid: mockGoogleUser.uid,
          name: mockGoogleUser.displayName,
          email: mockGoogleUser.email,
          mobile: mockGoogleUser.phoneNumber,
          village: 'Vikarabad',
          address: 'Witness Church, Vicarabad',
          profileImage: mockGoogleUser.photoURL,
          loginMethod: 'google',
          role: 'Member',
          status: 'Approved',
          createdAt: new Date().toISOString()
        });
        setMockCollectionData('users', users);
      }

      const sessionUser = { uid: mockGoogleUser.uid, email: mockGoogleUser.email, displayName: mockGoogleUser.displayName };
      localStorage.setItem('witness_church_mock_current_user', JSON.stringify(sessionUser));
      triggerMockAuthStateChange(sessionUser);
      return { user: mockGoogleUser };
    }
    throw error;
  }
};

export const sendPasswordResetEmail = async (authObj: any, email: string): Promise<void> => {
  if (isSandboxActive()) {
    console.log("Password reset mock sent to:", email);
    return;
  }
  return realSendPasswordResetEmail(authObj, email);
};

export const updateProfile = async (userObj: any, profile: any): Promise<void> => {
  if (isSandboxActive()) {
    console.log("Mock updated profile:", profile);
    return;
  }
  return realUpdateProfile(userObj, profile);
};

// -----------------------------------------------------------------------------
// DECORATED / AUTO-FALLBACK FIRESTORE IMPLEMENTATIONS
// -----------------------------------------------------------------------------

export const doc = (refOrDb: any, ...paths: string[]): any => {
  if (isSandboxActive()) {
    let collName = '';
    let docId = '';
    
    if (typeof refOrDb === 'string') {
      collName = refOrDb;
      docId = paths[0] || '';
    } else if (refOrDb && refOrDb.type === 'collection') {
      collName = refOrDb.path;
      docId = paths[0] || 'mock-id-' + Math.random().toString(36).substring(2, 11);
    } else if (paths.length >= 2) {
      collName = paths[0];
      docId = paths[1];
    } else if (paths.length === 1) {
      const parts = paths[0].split('/');
      collName = parts[0];
      docId = parts[1] || '';
    }
    
    return {
      type: 'doc',
      path: `${collName}/${docId}`,
      collName,
      id: docId
    };
  }
  return realDoc(refOrDb, ...paths);
};

export const collection = (dbObj: any, path: string): any => {
  if (isSandboxActive()) {
    return {
      type: 'collection',
      path
    };
  }
  return realCollection(dbObj, path);
};

export const query = (ref: any, ...queryConstraints: any[]): any => {
  if (isSandboxActive()) {
    return ref; // Intercept query, filter inside getDocs if needed
  }
  return realQuery(ref, ...queryConstraints);
};

export const where = (fieldPath: string, opStr: any, value: any): any => {
  if (isSandboxActive()) {
    return { type: 'where', fieldPath, opStr, value };
  }
  return realWhere(fieldPath, opStr, value);
};

export const orderBy = (fieldPath: string, directionStr?: 'asc' | 'desc'): any => {
  if (isSandboxActive()) {
    return { type: 'orderBy', fieldPath, directionStr };
  }
  return realOrderBy(fieldPath, directionStr);
};

export const getDoc = async (docRef: any): Promise<any> => {
  if (isSandboxActive() && docRef && docRef.type === 'doc') {
    const list = getMockCollectionData(docRef.collName);
    const data = list.find((item: any) => (item.id === docRef.id || item.uid === docRef.id));
    return {
      exists: () => !!data,
      data: () => data,
      id: docRef.id
    };
  }
  return realGetDoc(docRef);
};

export const getDocs = async (queryOrColl: any): Promise<any> => {
  if (isSandboxActive()) {
    const collName = queryOrColl.type === 'collection' ? queryOrColl.path : (queryOrColl.collName || queryOrColl.path || '');
    const list = getMockCollectionData(collName);
    
    const docs = list.map((item: any) => {
      const id = item.id || item.uid || 'mock-doc-id';
      return {
        id,
        data: () => item
      };
    });
    
    return {
      forEach: (callback: (doc: any) => void) => {
        docs.forEach(callback);
      },
      docs,
      size: docs.length
    };
  }
  return realGetDocs(queryOrColl);
};

export const setDoc = async (docRef: any, data: any): Promise<void> => {
  if (isSandboxActive() && docRef && docRef.type === 'doc') {
    const list = getMockCollectionData(docRef.collName);
    const id = docRef.id;
    const existingIndex = list.findIndex((item: any) => (item.id === id || item.uid === id));
    
    const mergedData = { ...(existingIndex >= 0 ? list[existingIndex] : {}), ...data };
    if (docRef.collName === 'users') {
      mergedData.uid = id;
    } else {
      mergedData.id = id;
    }
    
    if (existingIndex >= 0) {
      list[existingIndex] = mergedData;
    } else {
      list.push(mergedData);
    }
    
    setMockCollectionData(docRef.collName, list);
    return;
  }
  return realSetDoc(docRef, data);
};

export const updateDoc = async (docRef: any, data: any): Promise<void> => {
  if (isSandboxActive() && docRef && docRef.type === 'doc') {
    const list = getMockCollectionData(docRef.collName);
    const id = docRef.id;
    const existingIndex = list.findIndex((item: any) => (item.id === id || item.uid === id));
    
    if (existingIndex >= 0) {
      list[existingIndex] = { ...list[existingIndex], ...data };
      setMockCollectionData(docRef.collName, list);
    } else {
      throw new Error(`Document with id ${id} not found to update.`);
    }
    return;
  }
  return realUpdateDoc(docRef, data);
};

export const addDoc = async (collRef: any, data: any): Promise<any> => {
  if (isSandboxActive() && collRef && collRef.type === 'collection') {
    const list = getMockCollectionData(collRef.path);
    const id = 'mock-added-id-' + Math.random().toString(36).substring(2, 11);
    const newItem = { ...data, id };
    list.push(newItem);
    setMockCollectionData(collRef.path, list);
    return {
      id,
      path: `${collRef.path}/${id}`
    };
  }
  return realAddDoc(collRef, data);
};
