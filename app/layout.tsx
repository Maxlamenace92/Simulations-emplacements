import './globals.css';

export const metadata = {
  title: 'Stratus · Simulateur d\'insertion',
  description: 'Pré-visualisation photoréaliste pour emplacements OOH & DOOH',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
