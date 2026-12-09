import React, { createContext, useCallback, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';

export const ConfirmDialogContext = createContext(null);

export function ConfirmDialogProvider({ children }) {
  const [dialogState, setDialogState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    isDanger: false
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const onConfirmRef = useRef(null);
  const resolverRef = useRef(null);
  const processingRef = useRef(false);

  const closeDialog = useCallback((resolvedValue = false) => {
    processingRef.current = false;
    setDialogState((prev) => ({ ...prev, isOpen: false }));
    setIsProcessing(false);
    onConfirmRef.current = null;
    if (resolverRef.current) {
      resolverRef.current(resolvedValue);
      resolverRef.current = null;
    }
  }, []);

  const showConfirmDialog = useCallback(
    (titleOrOptions, message, onConfirm, confirmText = 'Confirm', isDanger = false) => {
      const options =
        typeof titleOrOptions === 'object' && titleOrOptions !== null
          ? titleOrOptions
          : { title: titleOrOptions, message, onConfirm, confirmText, isDanger };

      processingRef.current = false;
      onConfirmRef.current = options.onConfirm || null;
      setIsProcessing(false);
      setDialogState({
        isOpen: true,
        title: options.title || 'Confirm Action',
        message: options.message || '',
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        isDanger: Boolean(options.isDanger || options.destructive)
      });

      return new Promise((resolve) => {
        resolverRef.current = resolve;
      });
    },
    []
  );

  const handleConfirm = useCallback(async () => {
    if (processingRef.current || isProcessing) return;
    const callback = onConfirmRef.current;

    if (typeof callback === 'function') {
      processingRef.current = true;
      setIsProcessing(true);
      try {
        await callback();
        closeDialog(true);
      } catch (err) {
        processingRef.current = false;
        setIsProcessing(false);
      }
    } else {
      closeDialog(true);
    }
  }, [isProcessing, closeDialog]);

  const handleCancel = useCallback(() => {
    if (processingRef.current || isProcessing) return;
    closeDialog(false);
  }, [isProcessing, closeDialog]);

  const value = useMemo(
    () => ({ showConfirmDialog, isDialogOpen: dialogState.isOpen }),
    [showConfirmDialog, dialogState.isOpen]
  );

  return (
    <ConfirmDialogContext.Provider value={value}>
      {children}
      <ConfirmDialog
        isOpen={dialogState.isOpen}
        title={dialogState.title}
        message={dialogState.message}
        confirmText={dialogState.confirmText}
        cancelText={dialogState.cancelText}
        isDanger={dialogState.isDanger}
        isProcessing={isProcessing}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
      />
    </ConfirmDialogContext.Provider>
  );
}
