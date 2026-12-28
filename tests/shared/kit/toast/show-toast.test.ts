import { showErrorToast, showSuccessToast, toastManager } from '@/shared/kit/toast/show-toast';

test('announces an error urgently and a success politely', () => {
  const add = vi.spyOn(toastManager, 'add');

  showSuccessToast('Saved');
  expect(add).toHaveBeenLastCalledWith({ title: 'Saved', type: 'success' });

  showErrorToast('Failed');
  expect(add).toHaveBeenLastCalledWith({ title: 'Failed', type: 'error', priority: 'high' });
});
