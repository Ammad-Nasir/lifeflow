import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';

const USERS_KEY = 'lifeflow_users';
const SESSION_KEY = 'lifeflow_session';

const getUsers = async (): Promise<User[]> => {
  try {
    const data = await AsyncStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveUsers = async (users: User[]): Promise<void> => {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const signUp = async (
  name: string,
  email: string,
  password: string
): Promise<{ success: boolean; error?: string }> => {
  const users = await getUsers();
  const exists = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return { success: false, error: 'An account with this email already exists.' };
  }
  const newUser: User = {
    id: Date.now().toString(),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
  };
  users.push(newUser);
  await saveUsers(users);
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify({ id: newUser.id, name: newUser.name, email: newUser.email }));
  return { success: true };
};

export const login = async (
  email: string,
  password: string
): Promise<{ success: boolean; user?: Omit<User, 'password'>; error?: string }> => {
  const users = await getUsers();
  const user = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );
  if (!user) {
    return { success: false, error: 'Invalid email or password.' };
  }
  const sessionUser = { id: user.id, name: user.name, email: user.email };
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
  return { success: true, user: sessionUser };
};

export const logout = async (): Promise<void> => {
  await AsyncStorage.removeItem(SESSION_KEY);
};

export const getSession = async (): Promise<Omit<User, 'password'> | null> => {
  try {
    const data = await AsyncStorage.getItem(SESSION_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};
