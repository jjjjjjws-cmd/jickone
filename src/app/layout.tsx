import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Employee AI',
  description: '당신만의 AI 직원',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-gray-50 h-screen overflow-hidden">{children}</body>
    </html>
  )
}
