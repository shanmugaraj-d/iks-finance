import "./utilities.css";
import "./theme.css";
import BrowserWorkspace from "../components/BrowserWorkspace";
export const metadata = { title: "IKS Finance", icons: {icon: "/favicon.ico"}, description: "Finance account management" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function Layout({ children }) {
  return <html lang="en"><body><BrowserWorkspace>{children}</BrowserWorkspace></body></html>;
}