export type DeviceFrame = 'iphone16' | 'pixel9' | 'ipad' | 'web';

export type ActiveTab = 'emulator' | 'supabase' | 'code' | 'sdk54';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnectedToReal: boolean;
}

export interface TaskItem {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category: string;
  created_at: string;
}

export interface PostItem {
  id: string;
  user_id: string;
  author_name: string;
  author_avatar?: string;
  content: string;
  image_url?: string;
  likes_count: number;
  created_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  bio?: string;
  created_at: string;
}

export interface SupabaseApiLog {
  id: string;
  timestamp: string;
  method: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'AUTH' | 'STORAGE';
  tableOrEndpoint: string;
  queryOrBody: string;
  status: number;
  durationMs: number;
}

export interface ExpoProjectFile {
  path: string;
  language: string;
  content: string;
  description: string;
}
