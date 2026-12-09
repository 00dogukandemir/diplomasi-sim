import "./globals.css";

export const metadata = {
  title: "Kriz Masası | Siyasi Simülasyon Platformu",
  description: "Çok oyunculu uluslararası ilişkiler ve diplomasi simülasyonu",
};

export default function RootLayout({ children }) {
  return ( 
    <html lang="tr">
      <body className="antialiased min-h-screen bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
