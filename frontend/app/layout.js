import "./utilities.css";
import "./theme.css";
import BrowserWorkspace from "../components/BrowserWorkspace";
export const metadata = {
  title: "IKS Finance",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "IKS Finance",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  description: "Finance account management",
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#114b43",
};
export default function Layout({ children }) {
  return <html lang="en"><body><BrowserWorkspace>{children}</BrowserWorkspace></body></html>;
}