'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@prisma/client';

type UserStore = {
  currentUser: User | null;
  setCurrentUser: (user: User) => void;
  isActivityDrawerOpen: boolean;
  setActivityDrawerOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedPriorityFilter: string | null;
  setSelectedPriorityFilter: (priority: string | null) => void;
  selectedTagFilter: string | null;
  setSelectedTagFilter: (tag: string | null) => void;
};

export const useAppStore = create<UserStore>()(
  persist(
    (set) => ({
      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),
      isActivityDrawerOpen: false,
      setActivityDrawerOpen: (open) => set({ isActivityDrawerOpen: open }),
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
      selectedPriorityFilter: null,
      setSelectedPriorityFilter: (priority) => set({ selectedPriorityFilter: priority }),
      selectedTagFilter: null,
      setSelectedTagFilter: (tag) => set({ selectedTagFilter: tag }),
    }),
    {
      name: 'blackboard-user-store',
    }
  )
);
