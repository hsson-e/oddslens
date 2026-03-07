'use client';

import { useQuery } from '@tanstack/react-query';
import {
  getDemoComparisons,
  getDemoMovers,
  getDemoNews,
} from '@/lib/demo-data';

export function useComparisons() {
  return useQuery({
    queryKey: ['comparisons'],
    queryFn: async () => {
      // TODO: Replace with actual API call when backend is ready
      // const res = await fetch('/api/comparisons');
      // return res.json();
      return getDemoComparisons();
    },
    staleTime: 60_000,
  });
}

export function useMovers() {
  return useQuery({
    queryKey: ['movers'],
    queryFn: async () => {
      // TODO: Replace with actual API call
      return getDemoMovers();
    },
    staleTime: 60_000,
  });
}

export function useNews() {
  return useQuery({
    queryKey: ['news'],
    queryFn: async () => {
      // TODO: Replace with actual API call
      return getDemoNews();
    },
    staleTime: 60_000,
  });
}
