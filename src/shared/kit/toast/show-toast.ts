import { Toast } from '@base-ui/react/toast';

export const toastManager = Toast.createToastManager();

export const showSuccessToast = (title: string): string => toastManager.add({ title, type: 'success' });

export const showErrorToast = (title: string): string => toastManager.add({ title, type: 'error', priority: 'high' });
