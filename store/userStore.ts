import { create } from 'zustand';
import type { School } from '@/types';

interface UserState {
  school: School | null;
  setSchool: (school: School | null) => void;
}

export const useUserStore = create<UserState>((set) => ({
  school: null,
  setSchool: (school) => set({ school }),
}));
