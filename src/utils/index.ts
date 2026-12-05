import { Manrope, Roboto } from "next/font/google";
const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope'
})
export const createOrderCode = () => `DH-${new Date().getTime().toString().slice(-6)}`

export const formatDuration = (minutes: number = 0) => {
  if (!minutes || minutes <= 0) return '0 phút';
  const hours = Math.floor(minutes / 60);
  const remainMinutes = minutes % 60;
  if (hours > 0 && remainMinutes > 0) {
    return `${hours} giờ ${remainMinutes} phút`;
  }
  if (hours > 0) {
    return `${hours} giờ`;
  }
  return `${remainMinutes} phút`;
};

export const formatCourseDuration = (minutes: number = 0) => {
  if (!minutes || minutes <= 0) return '0p';
  const hours = Math.floor(minutes / 60);
  const remainMinutes = minutes % 60;
  if (hours > 0 && remainMinutes > 0) {
    return `${hours}h${remainMinutes}p`;
  }
  if (hours > 0) {
    return `${hours}h`;
  }
  return `${remainMinutes}p`;
};

export { manrope }