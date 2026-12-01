import "./utilities.css";
import "./theme.css";
import BrowserWorkspace from "../components/BrowserWorkspace";
export const metadata = { title: "Trail Finance", icons: {icon: "/favicon.ico"}, description: "Finance account management" };
export default function Layout({ children }) {
  return <html lang="en"><body><BrowserWorkspace>{children}</BrowserWorkspace></body></html>;
}