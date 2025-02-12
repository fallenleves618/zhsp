import { ref, provide, inject } from 'vue';

const snackbarRef = ref<any>(null);

export const provideSnackbar = () => {
  provide('showSnackbar', (message: { message: string; type?: string; duration?: number }) => {
    if (snackbarRef.value) {
      snackbarRef.value.showMessage(message);
    }
  });
  return snackbarRef;
};

export const useSnackbar = () => {
  const showSnackbar = inject('showSnackbar') as (message: { message: string; type?: 'success'| 'error'| 'info'| 'warning'; duration?: number }) => void;
  if (!showSnackbar) {
    throw new Error('SnackbarProvider is missing');
  }
  return { showSnackbar };
};
