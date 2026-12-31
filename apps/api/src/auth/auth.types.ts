export interface AuthUser {
  id: string; // Supabase auth user UUID
  email?: string;
  phone?: string;
  name?: string;
}
