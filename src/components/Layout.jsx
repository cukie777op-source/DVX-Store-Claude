import Footer from "@/components/dvx/Footer";
import Navbar from "@/components/dvx/Navbar";

export default function Layout({ children }) {
  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-16">{children}</main>
      <Footer />
    </div>
  );
}