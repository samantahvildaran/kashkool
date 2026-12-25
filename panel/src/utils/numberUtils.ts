/**
 * Convert Persian/Farsi digits to English digits
 * @param input - String that may contain Persian digits
 * @returns String with English digits
 */
export const convertPersianToEnglish = (input: string): string => {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  const englishDigits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  
  let result = input;
  
  persianDigits.forEach((persianDigit, index) => {
    const regex = new RegExp(persianDigit, 'g');
    result = result.replace(regex, englishDigits[index]);
  });
  
  return result;
};

/**
 * Format mobile number by removing spaces, dashes and converting Persian digits
 * @param mobile - Mobile number string
 * @returns Cleaned and converted mobile number
 */
export const formatMobileNumber = (mobile: string): string => {
  // Remove spaces, dashes, and other non-digit characters except Persian digits
  const cleaned = mobile.replace(/[^\d۰-۹]/g, '');
  
  // Convert Persian digits to English
  return convertPersianToEnglish(cleaned);
};