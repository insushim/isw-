import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './config';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  schoolId?: string;
  schoolName?: string;
  grade?: number;
  classNumber?: number;
  role: 'teacher' | 'admin';
  createdAt: Date;
}

// 회원가입
export const signUp = async (
  email: string,
  password: string,
  displayName: string
): Promise<User> => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // 프로필 업데이트
  await updateProfile(user, { displayName });

  // Firestore에 사용자 정보 저장
  await setDoc(doc(db, 'users', user.uid), {
    email,
    displayName,
    role: 'teacher',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return user;
};

// 로그인
export const signIn = async (email: string, password: string): Promise<User> => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

// 로그아웃
export const signOut = async (): Promise<void> => {
  await firebaseSignOut(auth);
};

// 현재 사용자 가져오기
export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};

// 사용자 프로필 가져오기
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const docRef = doc(db, 'users', userId);
  const docSnap = await getDoc(docRef);

  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as UserProfile;
  }
  return null;
};

// 사용자 프로필 업데이트
export const updateUserProfile = async (
  userId: string,
  data: Partial<UserProfile>
): Promise<void> => {
  const docRef = doc(db, 'users', userId);
  await setDoc(docRef, { ...data, updatedAt: serverTimestamp() }, { merge: true });
};

// 인증 상태 변경 리스너
export const onAuthChange = (callback: (user: User | null) => void): (() => void) => {
  return onAuthStateChanged(auth, callback);
};
