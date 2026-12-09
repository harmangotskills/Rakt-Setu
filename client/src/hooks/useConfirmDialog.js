import { useContext } from 'react';
import { ConfirmDialogContext } from '../context/ConfirmDialogContext';

export function useConfirmDialog() {
  const ctx = useContext(ConfirmDialogContext);
  if (!ctx) {
    throw new Error('useConfirmDialog must be used within a ConfirmDialogProvider');
  }
  return ctx;
}
