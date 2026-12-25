import { useState, useEffect } from 'react';
import useApi from './useApi';
import { API_ENDPOINTS } from '../services/api/apiEndpoints';

export interface User {
  id: number;
  username: string;
  full_name: string;
  activated_at: string;
  roles: Array<{
    name: string;
    display_name: string;
  }>;
}

export const useUsers = () => {
  const { callApi } = useApi();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      //   @ts-ignore
      const response = await callApi('get', `${API_ENDPOINTS.USERS}`, undefined, {
        paginate: 1000, // گرفتن همه کاربران
        is_activated: true // فقط کاربران فعال
      });
      //   @ts-ignore
      if (response?.status) {
        //   @ts-ignore
        setUsers(response.data || []);
      } else {
        setError('خطا در دریافت لیست کاربران');
      }
    } catch (err) {
      setError('خطا در ارتباط با سرور');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return { users, loading, error, refetch: fetchUsers };
};