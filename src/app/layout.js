import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import "./globals.css";

export const metadata = {
    title: "JoinForGood — Community Action & Volunteer Platform",
    description:
        "Discover local drives, volunteer with one click, and organize community impact events.",
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
            </body>
        </html>
    );
}