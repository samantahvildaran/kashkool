import React from 'react';
import { useUsers } from '../../hooks/useUsers';

interface UserSelectorProps {
  selectedUserId: number | null;
  onUserSelect: (userId: number | null) => void;
  className?: string;
  placeholder?: string;
}

const UserSelector: React.FC<UserSelectorProps> = ({
  selectedUserId,
  onUserSelect,
  className = "",
  placeholder = "انتخاب کاربر..."
}) => {
  const { users, loading, error } = useUsers();

  if (loading) {
    return (
      <select className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${className}`} disabled>
        <option>در حال بارگذاری...</option>
      </select>
    );
  }

  if (error) {
    return (
      <div className="text-red-600 text-sm">
        {error}
      </div>
    );
  }

  return (
    <select
      value={selectedUserId || ''}
      onChange={(e) => onUserSelect(e.target.value ? parseInt(e.target.value) : null)}
      className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 ${className}`}
    >
      <option value="">{placeholder}</option>
      {users.map((user) => (
        <option key={user.id} value={user.id}>
          {user.full_name}
        </option>
      ))}
    </select>
  );
};

export default UserSelector;