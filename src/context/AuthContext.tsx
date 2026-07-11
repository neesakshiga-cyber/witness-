import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  auth, 
  db, 
  googleProvider,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup,
  doc,
  getDoc,
  setDoc,
  updateDoc
} from '../lib/firebase';
import { ChurchUser } from '../types';
import pastorPhoto from '../assets/images/pastor_srikanth_kavali_1783745551196.jpg';

interface AuthContextType {
  user: ChurchUser | null;
  loading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (fields: Omit<ChurchUser, 'uid' | 'createdAt' | 'status' | 'role' | 'loginMethod'> & { password?: string }) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (uid: string, fields: Partial<ChurchUser>) => Promise<void>;
  quickLoginAsPastor: () => Promise<void>;
  quickLoginAsMember: (approved?: boolean) => Promise<void>;
  error: string | null;
  setError: (err: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ChurchUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Sync user profile from Firestore whenever Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setError(null);
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists()) {
            setUser(userDoc.data() as ChurchUser);
          } else {
            // Profile doesn't exist yet, we'll wait for registration flow
            // or if it's Google Auth, we'll bootstrap it inside loginWithGoogle.
            setUser(null);
          }
        } catch (err: any) {
          console.error("Error fetching user profile:", err);
          setError(err.message || "Failed to load user profile");
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Helper to check if a user is the Pastor Srikanth Kavali
  const determineRoleAndStatus = (email: string, mobile: string): { role: 'Pastor Admin' | 'Member'; status: 'Approved' | 'Pending' } => {
    const isPastorEmail = email.toLowerCase() === 'pastor@witnesschurch.org' || email.toLowerCase() === 'srikanth.kavali@gmail.com';
    const isPastorPhone = mobile.replace(/[^0-9]/g, '').includes('9573340285');
    
    if (isPastorEmail || isPastorPhone) {
      return { role: 'Pastor Admin', status: 'Approved' };
    }
    return { role: 'Member', status: 'Pending' };
  };

  // 1. Email Login
  const loginWithEmail = async (email: string, password: string) => {
    setError(null);
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userDocRef = doc(db, 'users', userCredential.user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const profile = userDoc.data() as ChurchUser;
        if (profile.status === 'Disabled') {
          await signOut(auth);
          throw new Error("Your account is disabled. Please contact Pastor Srikanth Kavali.");
        }
        setUser(profile);
      } else {
        throw new Error("User profile not found in database.");
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message;
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        errMsg = "Invalid email or password. Please try again.";
      }
      setError(errMsg);
      setLoading(false);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // 2. Email Register
  const registerWithEmail = async (fields: Omit<ChurchUser, 'uid' | 'createdAt' | 'status' | 'role' | 'loginMethod'> & { password?: string }) => {
    setError(null);
    setLoading(true);
    try {
      if (!fields.password) throw new Error("Password is required for registration.");
      
      const userCredential = await createUserWithEmailAndPassword(auth, fields.email, fields.password);
      const uid = userCredential.user.uid;
      
      const { role, status } = determineRoleAndStatus(fields.email, fields.mobile);

      const newUser: ChurchUser = {
        uid,
        name: fields.name,
        email: fields.email,
        mobile: fields.mobile,
        village: fields.village,
        address: fields.address,
        profileImage: fields.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
        loginMethod: 'email',
        role,
        status,
        createdAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'users', uid), newUser);
      setUser(newUser);
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message;
      if (err.code === 'auth/email-already-in-use') {
        errMsg = "This email is already registered. Please login instead.";
      }
      setError(errMsg);
      setLoading(false);
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // 3. Google Sign-In
  const loginWithGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const firebaseUser = userCredential.user;
      
      const userDocRef = doc(db, 'users', firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const profile = userDoc.data() as ChurchUser;
        if (profile.status === 'Disabled') {
          await signOut(auth);
          throw new Error("Your account is disabled. Please contact Pastor Srikanth Kavali.");
        }
        setUser(profile);
      } else {
        // Google profile needs to be created
        const email = firebaseUser.email || '';
        const name = firebaseUser.displayName || 'Google User';
        const photo = firebaseUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120';
        
        const { role, status } = determineRoleAndStatus(email, '');

        const newUser: ChurchUser = {
          uid: firebaseUser.uid,
          name,
          email,
          mobile: firebaseUser.phoneNumber || '',
          village: '',
          address: '',
          profileImage: photo,
          loginMethod: 'google',
          role,
          status, // 'Pending' for new members, 'Approved' if matched with Pastor
          createdAt: new Date().toISOString()
        };

        await setDoc(userDocRef, newUser);
        setUser(newUser);
      }
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      setError(err.message || "Google sign-in failed.");
      setLoading(false);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // 4. Logout
  const logout = async () => {
    setError(null);
    setLoading(true);
    try {
      await signOut(auth);
      setUser(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to sign out");
    } finally {
      setLoading(false);
    }
  };

  // 5. Update user profile
  const updateUserProfile = async (uid: string, fields: Partial<ChurchUser>) => {
    try {
      const userDocRef = doc(db, 'users', uid);
      await updateDoc(userDocRef, fields);
      
      // If we are updating ourselves, update our local user state
      if (user && user.uid === uid) {
        setUser(prev => prev ? { ...prev, ...fields } : null);
      }
    } catch (err: any) {
      console.error("Error updating user profile:", err);
      throw err;
    }
  };

  // 6. Fast Demo Admin Sign-In (Creates or logs in Pastor Srikanth Kavali)
  const quickLoginAsPastor = async () => {
    setError(null);
    setLoading(true);
    try {
      // We will try logging in, if it doesn't exist, we will register
      const pastorEmail = 'pastor@witnesschurch.org';
      const pastorPass = 'Pastor@95733';
      
      try {
        await loginWithEmail(pastorEmail, pastorPass);
      } catch (loginErr) {
        // Fallback: Create Pastor Srikanth Kavali profile in Firestore
        // Since Firebase Auth might block creating without API, let's create user with email/password
        const userCred = await createUserWithEmailAndPassword(auth, pastorEmail, pastorPass);
        const uid = userCred.user.uid;
        
        const pastorUser: ChurchUser = {
          uid,
          name: 'Pastor Srikanth Kavali',
          email: pastorEmail,
          mobile: '+91-9573340285',
          village: 'Vikarabad',
          address: 'Witness Church, Vicarabad, Telangana, India',
          profileImage: pastorPhoto,
          loginMethod: 'email',
          role: 'Pastor Admin',
          status: 'Approved',
          createdAt: new Date().toISOString()
        };

        await setDoc(doc(db, 'users', uid), pastorUser);
        setUser(pastorUser);
      }
    } catch (err: any) {
      console.error(err);
      setError("Demo Pastor login failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // 7. Fast Demo Member Sign-In
  const quickLoginAsMember = async (approved: boolean = true) => {
    setError(null);
    setLoading(true);
    try {
      const memberEmail = approved ? 'approved.member@witnesschurch.org' : 'pending.member@witnesschurch.org';
      const memberPass = 'Member@123';
      
      try {
        await loginWithEmail(memberEmail, memberPass);
      } catch (loginErr) {
        const userCred = await createUserWithEmailAndPassword(auth, memberEmail, memberPass);
        const uid = userCred.user.uid;
        
        const memberUser: ChurchUser = {
          uid,
          name: approved ? 'Brother Anand Raj' : 'Sister Mary Jyothi',
          email: memberEmail,
          mobile: '+91-9876543210',
          village: 'Kothagudem',
          address: 'Main Bazar, Kothagudem, Telangana',
          profileImage: approved 
            ? 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120'
            : 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
          loginMethod: 'email',
          role: 'Member',
          status: approved ? 'Approved' : 'Pending',
          createdAt: new Date().toISOString()
        };

        await setDoc(doc(db, 'users', uid), memberUser);
        setUser(memberUser);
      }
    } catch (err: any) {
      console.error(err);
      setError("Demo Member login failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      logout,
      updateUserProfile,
      quickLoginAsPastor,
      quickLoginAsMember,
      error,
      setError
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
