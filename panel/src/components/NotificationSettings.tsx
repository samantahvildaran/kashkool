import React from 'react';
import { Bell, BellOff, Settings, TestTube } from 'lucide-react';
import { useNotifications } from '../hooks/useNotification';

const NotificationSettings: React.FC = () => {
  const { 
    permission, 
    isSupported, 
    isSubscribed, 
    subscribe, 
    unsubscribe, 
    sendTestNotification 
  } = useNotifications();

  if (!isSupported) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-center gap-2 text-yellow-800">
          <BellOff className="w-5 h-5" />
          <span className="font-medium">مرورگر شما از نوتیفیکیشن پشتیبانی نمی‌کند</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <Settings className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">تنظیمات نوتیفیکیشن</h3>
          <p className="text-sm text-gray-600">مدیریت اطلاع‌رسانی‌های خود</p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Status */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            {isSubscribed ? (
              <Bell className="w-5 h-5 text-green-600" />
            ) : (
              <BellOff className="w-5 h-5 text-gray-400" />
            )}
            <div>
              <span className="font-medium text-gray-900">
                وضعیت نوتیفیکیشن
              </span>
              <p className="text-sm text-gray-600">
                {isSubscribed ? 'فعال' : 'غیرفعال'}
              </p>
            </div>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            isSubscribed 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-800'
          }`}>
            {permission}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {!isSubscribed ? (
            <button
              onClick={subscribe}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <Bell className="w-4 h-4" />
              فعال‌سازی نوتیفیکیشن
            </button>
          ) : (
            <>
              <button
                onClick={unsubscribe}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <BellOff className="w-4 h-4" />
                غیرفعال‌سازی
              </button>
              <button
                onClick={sendTestNotification}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <TestTube className="w-4 h-4" />
                تست
              </button>
            </>
          )}
        </div>

        {/* Info */}
        <div className="text-xs text-gray-500 bg-blue-50 p-3 rounded-lg">
          💡 با فعال‌سازی نوتیفیکیشن، از آخرین تغییرات قیمت طلا و اخبار مهم بازار مطلع خواهید شد.
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;