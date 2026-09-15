import { Manrope, Roboto } from "next/font/google";
const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope'
})
const roboto = Roboto({
  subsets: ['latin'],
  variable: '--font-roboto'
})
export { manrope, roboto }