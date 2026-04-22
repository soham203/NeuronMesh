import "./globals.css";
import { WalletProvider } from "@/context/WalletContext";
import { DemoProvider } from "@/context/DemoContext";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "NeuralMesh – Decentralized AI Training Marketplace",
  description:
    "Train machine learning models using decentralized GPU providers. Earn token rewards for contributing compute power.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased">
        <DemoProvider>
          <WalletProvider>
            {/* Background mesh gradient */}
            <div className="mesh-bg" />

            {/* Navigation */}
            <Navbar />

            {/* Main content */}
            <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
              {children}
            </main>

            {/* Footer */}
            <footer className="border-t border-white/5 py-8 mt-12">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
                <p>
                  © 2026 NeuralMesh – Decentralized AI Training Marketplace
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  Built with Next.js • Solidity • PyTorch • Flower FL
                </p>
              </div>
            </footer>
          </WalletProvider>
        </DemoProvider>
      </body>
    </html>
  );
}
