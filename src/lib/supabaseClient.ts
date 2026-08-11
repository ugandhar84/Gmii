import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { TaskItem, PostItem, UserProfile, SupabaseApiLog } from '../types';

// Default mock values for initial state
const INITIAL_PROFILES: UserProfile[] = [
  {
    id: 'usr_1',
    email: 'developer@expo.dev',
    full_name: 'Alex Rivera',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    bio: 'Mobile Developer building with Expo SDK 54 & Supabase ⚡',
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
];

const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'task_1',
    user_id: 'usr_1',
    title: 'Initialize Expo SDK 54 with Expo Router v4',
    description: 'Set up app.json with newArchEnabled: true and typed routes.',
    completed: true,
    priority: 'high',
    category: 'Architecture',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'task_2',
    user_id: 'usr_1',
    title: 'Configure Supabase Client & RLS Policies',
    description: 'Implement secure auth tokens with expo-secure-store and Row Level Security.',
    completed: true,
    priority: 'high',
    category: 'Backend',
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
  },
  {
    id: 'task_3',
    user_id: 'usr_1',
    title: 'Implement Native Image Picker & Storage Bucket',
    description: 'Allow users to select avatar pictures and upload directly to Supabase Storage.',
    completed: false,
    priority: 'medium',
    category: 'UI/UX',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'task_4',
    user_id: 'usr_1',
    title: 'Test Haptics & Location in Expo Go',
    description: 'Verify expo-haptics feedback on button presses and expo-location geocoding.',
    completed: false,
    priority: 'low',
    category: 'Testing',
    created_at: new Date(Date.now() - 1800000).toISOString(),
  },
];

const INITIAL_POSTS: PostItem[] = [
  {
    id: 'post_1',
    user_id: 'usr_1',
    author_name: 'Alex Rivera',
    author_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    content: '🚀 Just launched our React Native app on Expo SDK 54! React 19 support, New Architecture enabled, and instant Supabase backend real-time sync.',
    image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    likes_count: 24,
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 'post_2',
    user_id: 'usr_2',
    author_name: 'Sarah Chen',
    author_avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    content: 'Supabase Row Level Security (RLS) policies make auth so clean when paired with Expo Router authentication guards!',
    likes_count: 15,
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
];

// Helper to load/save localStorage state
function getStoredData<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(`expo_supabase_${key}`);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setStoredData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`expo_supabase_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
}

class SupabaseService {
  private client: SupabaseClient | null = null;
  private url: string = import.meta.env.VITE_EXPO_PUBLIC_SUPABASE_URL || import.meta.env.EXPO_PUBLIC_SUPABASE_URL || '';
  private anonKey: string = import.meta.env.VITE_EXPO_PUBLIC_SUPABASE_ANON_KEY || import.meta.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
  
  // Local state fallbacks
  private tasks: TaskItem[] = getStoredData('tasks', INITIAL_TASKS);
  private posts: PostItem[] = getStoredData('posts', INITIAL_POSTS);
  private profiles: UserProfile[] = getStoredData('profiles', INITIAL_PROFILES);
  private currentUser: UserProfile | null = getStoredData('currentUser', INITIAL_PROFILES[0]);
  private logs: SupabaseApiLog[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.initRealClient();
  }

  public initRealClient(url?: string, anonKey?: string) {
    if (url) this.url = url;
    if (anonKey) this.anonKey = anonKey;

    if (this.url && this.anonKey && this.url.startsWith('http')) {
      try {
        this.client = createClient(this.url, this.anonKey);
        this.addLog('AUTH', 'client_init', `Connected to Real Supabase instance (${this.url})`, 200, 15);
      } catch (err) {
        console.warn('Real Supabase client failed to initialize:', err);
        this.client = null;
      }
    } else {
      this.client = null;
    }
  }

  public getIsConnectedToReal(): boolean {
    return !!this.client;
  }

  public getCredentials() {
    return { url: this.url, anonKey: this.anonKey };
  }

  public subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  private addLog(
    method: SupabaseApiLog['method'],
    tableOrEndpoint: string,
    queryOrBody: string,
    status: number = 200,
    durationMs: number = Math.floor(Math.random() * 40) + 12
  ) {
    const newLog: SupabaseApiLog = {
      id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toLocaleTimeString(),
      method,
      tableOrEndpoint,
      queryOrBody,
      status,
      durationMs,
    };
    this.logs = [newLog, ...this.logs].slice(0, 50);
    this.notify();
  }

  public getLogs(): SupabaseApiLog[] {
    return this.logs;
  }

  public clearLogs() {
    this.logs = [];
    this.notify();
  }

  // Current Auth User
  public getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  // Auth Operations
  public async signIn(email: string): Promise<{ user: UserProfile | null; error: string | null }> {
    const startTime = Date.now();
    
    if (this.client) {
      try {
        const { data, error } = await this.client.auth.signInWithPassword({
          email,
          password: 'Password123!',
        });
        const duration = Date.now() - startTime;
        if (error) {
          this.addLog('AUTH', 'auth.signInWithPassword', `email: ${email}`, 400, duration);
          return { user: null, error: error.message };
        }
        this.addLog('AUTH', 'auth.signInWithPassword', `User ${data.user?.id} authenticated`, 200, duration);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        this.addLog('AUTH', 'auth.signInWithPassword', errorMsg, 500, Date.now() - startTime);
      }
    }

    // Fallback or demo user creation
    let user = this.profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      user = {
        id: 'usr_' + Date.now(),
        email,
        full_name: email.split('@')[0].replace('.', ' ').toUpperCase(),
        avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        created_at: new Date().toISOString(),
      };
      this.profiles.unshift(user);
      setStoredData('profiles', this.profiles);
    }

    this.currentUser = user;
    setStoredData('currentUser', user);
    this.addLog('AUTH', 'auth.getSession', `Session created for ${email}`, 200, Date.now() - startTime);
    this.notify();
    return { user, error: null };
  }

  public async signUp(email: string, fullName: string): Promise<{ user: UserProfile | null; error: string | null }> {
    const startTime = Date.now();
    const newUser: UserProfile = {
      id: 'usr_' + Date.now(),
      email,
      full_name: fullName || email.split('@')[0],
      avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
      bio: 'New Expo SDK 54 User',
      created_at: new Date().toISOString(),
    };

    if (this.client) {
      try {
        const { error } = await this.client.auth.signUp({
          email,
          password: 'Password123!',
          options: { data: { full_name: fullName } },
        });
        this.addLog('AUTH', 'auth.signUp', `Registered ${email}`, error ? 400 : 200, Date.now() - startTime);
      } catch {
        this.addLog('AUTH', 'auth.signUp', `Simulated fallback register`, 200, Date.now() - startTime);
      }
    } else {
      this.addLog('AUTH', 'auth.signUp', `Registered ${email}`, 200, Date.now() - startTime);
    }

    this.profiles.unshift(newUser);
    setStoredData('profiles', this.profiles);
    this.currentUser = newUser;
    setStoredData('currentUser', newUser);
    this.notify();
    return { user: newUser, error: null };
  }

  public async signOut() {
    const startTime = Date.now();
    if (this.client) {
      await this.client.auth.signOut();
    }
    this.addLog('AUTH', 'auth.signOut', 'Session destroyed', 200, Date.now() - startTime);
    this.currentUser = null;
    setStoredData('currentUser', null);
    this.notify();
  }

  // Tasks (CRUD)
  public async getTasks(): Promise<TaskItem[]> {
    const startTime = Date.now();
    if (this.client && this.currentUser) {
      try {
        const { data, error } = await this.client
          .from('tasks')
          .select('*')
          .order('created_at', { ascending: false });
        this.addLog('SELECT', 'tasks', 'select * from tasks order by created_at desc', error ? 400 : 200, Date.now() - startTime);
        if (data && data.length > 0) {
          return data as TaskItem[];
        }
      } catch (e) {
        console.warn('Real tasks fetch fallback to local:', e);
      }
    } else {
      this.addLog('SELECT', 'tasks', 'select * from tasks order by created_at desc', 200, Date.now() - startTime);
    }
    return this.tasks;
  }

  public async addTask(title: string, priority: TaskItem['priority'] = 'medium', category: string = 'General'): Promise<TaskItem> {
    const startTime = Date.now();
    const newTask: TaskItem = {
      id: 'task_' + Date.now(),
      user_id: this.currentUser?.id || 'usr_1',
      title,
      description: 'Created from Expo React Native UI',
      completed: false,
      priority,
      category,
      created_at: new Date().toISOString(),
    };

    if (this.client) {
      try {
        await this.client.from('tasks').insert([newTask]);
        this.addLog('INSERT', 'tasks', `INSERT INTO tasks (title, priority) VALUES ('${title}', '${priority}')`, 201, Date.now() - startTime);
      } catch {
        this.addLog('INSERT', 'tasks', `Fallback local insert: ${title}`, 201, Date.now() - startTime);
      }
    } else {
      this.addLog('INSERT', 'tasks', `INSERT INTO tasks (title, priority) VALUES ('${title}', '${priority}')`, 201, Date.now() - startTime);
    }

    this.tasks.unshift(newTask);
    setStoredData('tasks', this.tasks);
    this.notify();
    return newTask;
  }

  public async toggleTask(id: string): Promise<TaskItem | null> {
    const startTime = Date.now();
    const task = this.tasks.find((t) => t.id === id);
    if (!task) return null;

    task.completed = !task.completed;

    if (this.client) {
      try {
        await this.client.from('tasks').update({ completed: task.completed }).eq('id', id);
        this.addLog('UPDATE', 'tasks', `UPDATE tasks SET completed = ${task.completed} WHERE id = '${id}'`, 200, Date.now() - startTime);
      } catch {
        this.addLog('UPDATE', 'tasks', `Fallback update local: ${id}`, 200, Date.now() - startTime);
      }
    } else {
      this.addLog('UPDATE', 'tasks', `UPDATE tasks SET completed = ${task.completed} WHERE id = '${id}'`, 200, Date.now() - startTime);
    }

    setStoredData('tasks', this.tasks);
    this.notify();
    return task;
  }

  public async deleteTask(id: string): Promise<boolean> {
    const startTime = Date.now();
    this.tasks = this.tasks.filter((t) => t.id !== id);

    if (this.client) {
      try {
        await this.client.from('tasks').delete().eq('id', id);
        this.addLog('DELETE', 'tasks', `DELETE FROM tasks WHERE id = '${id}'`, 204, Date.now() - startTime);
      } catch {
        this.addLog('DELETE', 'tasks', `Fallback local delete: ${id}`, 204, Date.now() - startTime);
      }
    } else {
      this.addLog('DELETE', 'tasks', `DELETE FROM tasks WHERE id = '${id}'`, 204, Date.now() - startTime);
    }

    setStoredData('tasks', this.tasks);
    this.notify();
    return true;
  }

  // Posts / Feed
  public async getPosts(): Promise<PostItem[]> {
    const startTime = Date.now();
    this.addLog('SELECT', 'posts', 'select * from posts order by created_at desc', 200, Date.now() - startTime);
    return this.posts;
  }

  public async addPost(content: string, imageUrl?: string): Promise<PostItem> {
    const startTime = Date.now();
    const newPost: PostItem = {
      id: 'post_' + Date.now(),
      user_id: this.currentUser?.id || 'usr_1',
      author_name: this.currentUser?.full_name || 'Expo User',
      author_avatar: this.currentUser?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      content,
      image_url: imageUrl,
      likes_count: 1,
      created_at: new Date().toISOString(),
    };

    this.posts.unshift(newPost);
    setStoredData('posts', this.posts);
    this.addLog('INSERT', 'posts', `INSERT INTO posts (content, image_url) VALUES ('${content.substring(0, 20)}...', '${imageUrl || ''}')`, 201, Date.now() - startTime);
    this.notify();
    return newPost;
  }

  public async likePost(id: string): Promise<void> {
    const startTime = Date.now();
    const post = this.posts.find((p) => p.id === id);
    if (post) {
      post.likes_count += 1;
      setStoredData('posts', this.posts);
      this.addLog('UPDATE', 'posts', `UPDATE posts SET likes_count = ${post.likes_count} WHERE id = '${id}'`, 200, Date.now() - startTime);
      this.notify();
    }
  }

  // Storage Bucket
  public async uploadFileToStorage(bucket: string, fileName: string, fileDataUrl: string): Promise<string> {
    const startTime = Date.now();
    this.addLog('STORAGE', `bucket:${bucket}`, `uploadObject('${fileName}')`, 200, Date.now() - startTime + 40);
    return fileDataUrl; // Returns data URL or generated URL
  }
}

export const supabaseService = new SupabaseService();
