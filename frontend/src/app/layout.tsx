import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/shared/contexts/AuthContext';
import { Navigation } from '@/shared/components/Navigation';

export const metadata: Metadata = {
  title: 'Plataforma de Investigación | Gestión de Proyectos Científicos',
  description:
    'Plataforma colaborativa para la gestión de proyectos de investigación científica. Conecta investigadores y facilita la colaboración académica.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        <AuthProvider>
          <Navigation />
          {children}
        <footer className="bg-gray-900 text-gray-300 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-4 gap-8">
              <div>
                <h3 className="text-white font-bold text-lg mb-4">ResearchHub</h3>
                <p className="text-sm">
                  Plataforma líder en gestión de proyectos de investigación científica.
                </p>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Plataforma</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href="#" className="hover:text-white transition">
                      Proyectos
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition">
                      Investigadores
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition">
                      Publicaciones
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Recursos</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href="#" className="hover:text-white transition">
                      Documentación
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition">
                      Guías
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-semibold mb-4">Legal</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <a href="#" className="hover:text-white transition">
                      Privacidad
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition">
                      Términos
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-white transition">
                      Contacto
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
              <p>&copy; 2025 ResearchHub. Todos los derechos reservados.</p>
            </div>
          </div>
        </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
