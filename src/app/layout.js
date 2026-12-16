import "./globals.css";

export const metadata = {
  title: "NIGHT BOOST · Rocket League Boosting",
  description: "Reach your next rank. Your rank. Your goal. Our boost.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
