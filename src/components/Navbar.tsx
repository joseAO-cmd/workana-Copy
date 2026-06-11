"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-workana-green rounded-lg flex items-center justify-center transition-transform group-hover:scale-110">
              <span className="text-white font-bold text-lg">W</span>
            </div>
            <span className="text-xl font-bold text-workana-gray-900">
              Work<span className="text-workana-green">ana</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              className="text-workana-gray-600 hover:text-workana-green transition-colors font-medium"
            >
              Inicio
            </Link>
            {session ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-workana-gray-600 hover:text-workana-green transition-colors font-medium"
                >
                  Dashboard
                </Link>
                {session.user?.role === "CLIENT" ? (
                  <Link
                    href="/projects/create"
                    className="text-workana-gray-600 hover:text-workana-green transition-colors font-medium"
                  >
                    Publicar Proyecto
                  </Link>
                ) : (
                  <Link
                    href="/projects"
                    className="text-workana-gray-600 hover:text-workana-green transition-colors font-medium"
                  >
                    Buscar Proyectos
                  </Link>
                )}
                <Link
                  href="/profile"
                  className="text-workana-gray-600 hover:text-workana-green transition-colors font-medium"
                >
                  Mi Perfil
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="#como-funciona"
                  className="text-workana-gray-600 hover:text-workana-green transition-colors font-medium"
                >
                  Cómo Funciona
                </Link>
                <Link
                  href="#categorias"
                  className="text-workana-gray-600 hover:text-workana-green transition-colors font-medium"
                >
                  Categorías
                </Link>
              </>
            )}
          </div>

          {/* Auth buttons */}
          <div className="flex items-center gap-3">
            {session ? (
              <>
                <span className="text-sm text-workana-gray-600 hidden sm:block">
                  Hola,{" "}
                  <span className="font-semibold text-workana-gray-800">
                    {session.user?.name}
                  </span>
                </span>
                <Link
                  href="/dashboard"
                  className="btn-workana !py-2 !px-5 text-sm"
                >
                  Dashboard
                </Link>
                <button
                  onClick={() => signOut()}
                  className="btn-workana-outline !py-2 !px-5 text-sm"
                >
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="btn-workana-outline !py-2 !px-5 text-sm"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  href="/register"
                  className="btn-workana !py-2 !px-5 text-sm"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
