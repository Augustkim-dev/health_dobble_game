import './globals.css'

export const metadata = {
  title: '보건교육 도블',
  description: '보건교육 심볼을 활용한 도블 게임',
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
