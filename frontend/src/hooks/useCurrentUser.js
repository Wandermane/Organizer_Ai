import { useMemo } from 'react';
import { authStorage } from '../api/client';

export default function useCurrentUser() {
  return useMemo(() => authStorage.getUser(), []);
}
