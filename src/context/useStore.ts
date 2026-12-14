import { useContext } from 'react';
import { StoreContext } from './StoreContextState';

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore должен использоваться внутри StoreProvider');
  }
  return context;
}
