'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Teacher {
    id: string;
    name: string;
    email: string;
}

interface AuthState {
    teacher: Teacher | null;
    token: string | null;
    setAuth: (teacher: Teacher, token: string) => void;
    logout: () => void;
    isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            teacher: null,
            token: null,
            setAuth: (teacher, token) => set({ teacher, token }),
            logout: () => set({ teacher: null, token: null }),
            isAuthenticated: () => !!get().token,
        }),
        {
            name: 'auth-storage',
        }
    )
);
