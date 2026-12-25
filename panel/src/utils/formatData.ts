import moment from 'jalali-moment';

// Define the configuration type for formatting
type FormatJalaliDateConfig = {
    includeDate?: boolean;
    includeTime?: boolean;
};

function formatJalaliDate(isoDate: string, config: FormatJalaliDateConfig = { includeDate: true, includeTime: false }): string {
    if (!isoDate) return 'تاریخی وارد نشده است';
    // Convert the ISO date to a Jalali moment instance with Persian locale
    const m = moment(isoDate).locale('fa');

    let formatStr = '';

    // Append date part if requested
    if (config.includeDate) {
        formatStr += 'YYYY/MM/DD';
    }

    // Append time part (with seconds) if requested
    if (config.includeTime) {
        // Add separator if both date and time are included
        formatStr += (formatStr ? ' - ' : '') + 'HH:mm:ss';
    }

    // Return the formatted string
    return m.format(formatStr);
}

export default formatJalaliDate;
