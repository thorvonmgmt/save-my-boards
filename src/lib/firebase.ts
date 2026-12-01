import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getFirestore,
  setDoc,
} from 'firebase/firestore';

const env = (import.meta as unknown as { env?: Record<string, string> }).env || {};

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId
);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

const googleProvider = new GoogleAuthProvider();

export async function signInWithGooglePopup(): Promise<User | null> {
  if (!auth) return null;
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutGoogle(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function loadUserCloudData(uid: string): Promise<{
  profile?: Record<string, unknown>;
  checkedIds?: Record<string, boolean>;
} | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return snap.data() as {
    profile?: Record<string, unknown>;
    checkedIds?: Record<string, boolean>;
  };
}

export async function saveUserCloudData(
  uid: string,
  data: {
    profile?: Record<string, unknown>;
    checkedIds?: Record<string, boolean>;
  }
): Promise<void> {
  if (!db) return;
  await setDoc(
    doc(db, 'users', uid),
    {
      ...data,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

export async function submitProjectRequestCloud(payload: {
  subject: string;
  topic: string;
  contact: string;
  username?: string;
  email?: string;
}): Promise<void> {
  if (!db) return;
  await addDoc(collection(db, 'project_requests'), {
    ...payload,
    createdAt: new Date().toISOString(),
  });
}

export async function submitCommunityAppCloud(payload: {
  username: string;
  email: string;
  classLevel: string;
  stream: string;
  schoolType: string;
  goal: string;
  groupLabel: string;
}): Promise<void> {
  if (!db) return;
  await addDoc(collection(db, 'community_applications'), {
    ...payload,
    createdAt: new Date().toISOString(),
  });
}
