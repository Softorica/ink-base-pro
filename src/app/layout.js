import { DM_Sans } from 'next/font/google'
import { GlobalStateProvider } from '@/context/GolobalStateProvider';
import { ThemeProvider } from '@/layout/theme-provider/theme-provider';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'react-perfect-scrollbar/dist/css/styles.css';
import '@/styles/scss/style.scss';

// Font Family
const dm_sans = DM_Sans({
  weight: ["400", "500", "700"],
  display: "swap",
  subsets: ["latin"],
  variable: '--font-jampack'
})

// metadata
export const metadata = {
  title: 'InkBase Pro | Tattoo Studio Management',
  description: 'US-first tattoo studio SaaS for bookings, clients, consent, and studio operations.',
  keywords: ['InkBase Pro', 'tattoo studio', 'booking', 'studio management', 'SaaS'],
}


export default function RootLayout({ children }) {

  return (
    <html lang="en" className={`${dm_sans.variable}`} data-bs-theme="dark">
      <body>
        <ThemeProvider>

          <GlobalStateProvider>
            {children}
          </GlobalStateProvider>
        </ThemeProvider>

      </body>
    </html>
  )
}
