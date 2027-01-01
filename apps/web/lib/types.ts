export type Role = 'ADMIN' | 'MEMBER';
export type MealSlot = 'BREAKFAST' | 'LUNCH' | 'SNACK' | 'DINNER';

export interface Profile {
  id: string;
  email: string | null;
  phone: string | null;
  name: string;
  avatarKey: string | null;
  profilePhotoUrl: string | null;
}
export interface HomeSummary { homeId: string; homeName: string; role: Role }
export interface MeResponse { profile: Profile; homes: HomeSummary[] }

export interface Member {
  userId: string;
  name: string;
  role: Role;
  avatarKey: string | null;
  profilePhotoUrl: string | null;
  isMe: boolean;
}
export interface HomeDetail {
  id: string;
  name: string;
  myRole: Role;
  inviteCode: string | null;
  members: Member[];
}

export interface Dish {
  id: string;
  name: string;
  slug: string | null;
  baseSlug?: string | null;
  isSystem: boolean;
  slot: MealSlot | null;
  photoUrl: string | null;
  ingredients: string[];
  nutrition: { kcal?: number; protein?: number; carbs?: number; fat?: number; serving?: string };
}
export interface Meal {
  id: string;
  date: string;
  slot: MealSlot;
  dish: Dish;
  note: string | null;
}

export type GroceryStatus = 'PENDING' | 'ACCEPTED' | 'BOUGHT' | 'ALREADY_HOME' | 'REASSIGNED';
export interface GroceryItem {
  id: string;
  name: string;
  quantity: string;
  photoUrl: string | null;
  status: GroceryStatus;
  assigneeId: string;
  addedById: string;
  isMine: boolean;
  assignee: { id: string; name: string; avatarKey: string | null; profilePhotoUrl: string | null };
  addedBy: { id: string; name: string };
}

export interface Suggestion {
  id: string;
  dishName: string;
  note: string | null;
  forDate: string | null;
  status: 'PENDING' | 'ACCEPTED' | 'LATER' | 'DECLINED';
  author: { id: string; name: string; avatarKey: string | null; profilePhotoUrl: string | null };
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  data: { tab?: string; [key: string]: unknown };
  readAt: string | null;
  createdAt: string;
}
