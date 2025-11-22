import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  User,
  sendEmailVerification,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "./config";
import { User as AppUser } from "@/types";

export const signUp = async (
  email: string,
  password: string,
  loginId: string,
  displayName?: string
): Promise<User> => {
  // Validate login ID (6-12 characters, unique)
  if (loginId.length < 6 || loginId.length > 12) {
    throw new Error("Login ID must be between 6-12 characters");
  }

  // Check if login ID already exists (with offline error handling)
  try {
    const loginIdDoc = await getDoc(doc(db, "loginIds", loginId));
    if (loginIdDoc.exists()) {
      throw new Error("Login ID already exists");
    }
  } catch (error: any) {
    // If offline or network error, we'll still try to create the user
    // The uniqueness will be enforced by Firestore rules
    if (error.code === "unavailable" || error.message?.includes("offline")) {
      console.warn("Firestore offline, proceeding with signup. Uniqueness will be checked on server.");
      // Continue with signup - Firestore rules will enforce uniqueness
    } else {
      throw error;
    }
  }

  // Create user (this works offline too, will sync when online)
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Send email verification (skip if offline)
  try {
    await sendEmailVerification(user);
  } catch (error: any) {
    console.warn("Email verification failed (may be offline):", error);
  }

  // Save login ID mapping (with error handling)
  try {
    await setDoc(doc(db, "loginIds", loginId), {
      userId: user.uid,
      email: user.email,
    });
  } catch (error: any) {
    if (error.code === "unavailable" || error.message?.includes("offline")) {
      // If offline, the write will be queued and synced when online
      console.warn("Firestore offline, login ID will be saved when online");
    } else if (error.code === "permission-denied") {
      throw new Error("Signup failed. Please check Firestore security rules.");
    } else {
      throw error;
    }
  }

  // Create user document (with error handling)
  try {
    const userData: AppUser = {
      id: user.uid,
      email: user.email || "",
      displayName: displayName || loginId,
      role: "staff",
      createdAt: new Date(),
    };

    await setDoc(doc(db, "users", user.uid), userData);
  } catch (error: any) {
    if (error.code === "unavailable" || error.message?.includes("offline")) {
      console.warn("Firestore offline, user data will be saved when online");
    } else if (error.code === "permission-denied") {
      throw new Error("Signup failed. Please check Firestore security rules.");
    } else {
      throw error;
    }
  }

  return user;
};

export const login = async (loginIdOrEmail: string, password: string): Promise<User> => {
  // Check if it's a login ID or email
  let email = loginIdOrEmail;
  
  // If it's a login ID (doesn't contain @), look up the email
  if (!loginIdOrEmail.includes("@")) {
    const loginIdDoc = await getDoc(doc(db, "loginIds", loginIdOrEmail));
    if (!loginIdDoc.exists()) {
      throw new Error("Invalid Login Id or Password");
    }
    email = loginIdDoc.data().email;
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error: any) {
    throw new Error("Invalid Login Id or Password");
  }
};

export const logout = async (): Promise<void> => {
  await signOut(auth);
};

export const resetPassword = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email);
};

export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};

export const getUserData = async (userId: string): Promise<AppUser | null> => {
  const userDoc = await getDoc(doc(db, "users", userId));
  if (!userDoc.exists()) {
    return null;
  }
  return { id: userDoc.id, ...userDoc.data() } as AppUser;
};
