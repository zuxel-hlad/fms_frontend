import { changePassword, login, registerAdmin, resetPassword, sendResetCode } from '@/entities/auth/api/auth-api';
import { Role } from '@/entities/user';
import { apiRequest, interceptedApiRequest } from '@/shared/api';

vi.mock('@/shared/api', () => ({ apiRequest: vi.fn(), interceptedApiRequest: vi.fn() }));

test('logs in without a token, wrapping the values in user', async () => {
  const values = { email: 'admin@hotbox.test', password: 'secret-password' };

  await login(values);

  expect(apiRequest).toHaveBeenCalledWith({ method: 'POST', url: '/auth/login', data: { user: values } });
});

test('registers an administrator without a token', async () => {
  const values = {
    email: 'admin@hotbox.test',
    password: 'secret-password',
    firstName: 'Андрій',
    lastName: 'Бондар',
    phone: '+380501234567',
  };

  await registerAdmin(values);

  expect(apiRequest).toHaveBeenCalledWith({
    method: 'POST',
    url: '/auth/register',
    data: { user: { ...values, role: Role.ADMIN } },
  });
});

test('asks for a reset code without a token', async () => {
  const data = { email: 'admin@hotbox.test' };

  await sendResetCode(data);

  expect(apiRequest).toHaveBeenCalledWith({ method: 'POST', url: '/auth/password/reset/send-otp', data });
});

test('resets the password with the code', async () => {
  const data = { email: 'admin@hotbox.test', code: '390724', password: 'secret-password' };

  await resetPassword(data);

  expect(apiRequest).toHaveBeenCalledWith({ method: 'POST', url: '/auth/password/reset/verify-otp', data });
});

test('changes the password with a token and without the repeated one', async () => {
  await changePassword({ oldPassword: 'old-password', newPassword: 'new-password', confirmPassword: 'new-password' });

  expect(interceptedApiRequest).toHaveBeenCalledWith({
    method: 'PUT',
    url: '/auth/password/change',
    data: { password: { oldPassword: 'old-password', newPassword: 'new-password' } },
  });
});
