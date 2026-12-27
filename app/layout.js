import './globals.css';

export const metadata = {
  title: 'Consensus Club — Plateforme Collaborative',
  description: 'Club d’investissement collaboratif privé',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
