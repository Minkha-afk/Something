import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { loginRequest, signupRequest, LoginPayload, SignupPayload } from '../api/auth.api';
import { useAuthStore } from '../store/authStore';
import { RootStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const extractMessage = (error: unknown): string => {
  if (error instanceof AxiosError) {
    return (error.response?.data as { message?: string })?.message ?? error.message;
  }
  return 'An unexpected error occurred';
};

export const useLogin = () => {
  const { saveAuth } = useAuthStore();
  const navigation = useNavigation<NavProp>();

  return useMutation({
    mutationFn: (payload: LoginPayload) => loginRequest(payload),
    onSuccess: async (response) => {
      await saveAuth(response.data.token, response.data.user);
      navigation.reset({ index: 0, routes: [{ name: 'Tasks' }] });
    },
    onError: (error: unknown) => extractMessage(error),
  });
};

export const useSignup = () => {
  const { saveAuth } = useAuthStore();
  const navigation = useNavigation<NavProp>();

  return useMutation({
    mutationFn: (payload: SignupPayload) => signupRequest(payload),
    onSuccess: async (response) => {
      await saveAuth(response.data.token, response.data.user);
      navigation.reset({ index: 0, routes: [{ name: 'Tasks' }] });
    },
    onError: (error: unknown) => extractMessage(error),
  });
};

export const useLogout = () => {
  const { clearAuth } = useAuthStore();
  const navigation = useNavigation<NavProp>();

  return async () => {
    await clearAuth();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };
};
