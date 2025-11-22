// Minimal mock auth surface for dev/demo use. Replaces Firebase auth calls.

type AppUser = {
  uid: string;
  email: string;
  displayName?: string;
  role?: string;
};

const demoUser: AppUser = { uid: "user_demo", email: "demo@local", displayName: "Demo User", role: "inventory_manager" };

const users: Array<{ email: string; password: string; user: AppUser }> = [
  { email: demoUser.email, password: "password", user: demoUser },
];

export const signUp = async (email: string, password: string, loginId?: string, displayName?: string) => {
  const exists = users.find((u) => u.email === email);
  if (exists) throw new Error("Email already exists");
  const user = { uid: `user_${Math.random().toString(36).slice(2, 9)}`, email, displayName: displayName || loginId || email, role: "staff" };
  users.push({ email, password, user });
  return user;
};

export const login = async (loginIdOrEmail: string, password: string) => {
  const found = users.find((u) => u.email === loginIdOrEmail || u.user.displayName === loginIdOrEmail || (loginIdOrEmail === "demo" && u.email === demoUser.email));
  if (!found || found.password !== password) throw new Error("Invalid credentials");
  return found.user as any;
};

export const logout = async () => {
  // no-op for demo
};

export const resetPassword = async (email: string) => {
  // In a real app, send reset email. Here we just return.
  return;
};

export const getCurrentUser = () => {
  // For server-side pages we'll return the demo user so pages render.
  return demoUser as any;
};

export const getUserData = async (userId: string) => {
  const found = users.find((u) => u.user.uid === userId);
  return found ? found.user : null;
};
