"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Error al iniciar sesión. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-workana-dark via-workana-dark-2 to-workana-navy items-center justify-center p-12">
        <div className="absolute top-8 left-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-workana-green rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">W</span>
            </div>
            <span className="text-2xl font-bold text-white">
              Work<span className="text-workana-green">ana</span>
            </span>
          </Link>
        </div>

        <div className="absolute top-20 right-20 w-64 h-64 bg-workana-green/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-workana-blue/10 rounded-full blur-3xl animate-float delay-500" />

        <div className="relative z-10 max-w-md animate-fade-in-up">
          <h2 className="text-4xl font-extrabold text-white mb-6 leading-tight">
            Bienvenido de vuelta a la comunidad{" "}
            <span className="gradient-text">freelance</span>
          </h2>
          <p className="text-gray-300 text-lg leading-relaxed mb-8">
            Accede a miles de proyectos o gestiona tus contrataciones desde un
            solo lugar.
          </p>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-gray-300">
              <div className="w-10 h-10 bg-workana-green/20 rounded-xl flex items-center justify-center shrink-0">
                <span className="text-workana-green">✓</span>
              </div>
              <span>Encuentra proyectos que se ajusten a tu perfil</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300">
              <div className="w-10 h-10 bg-workana-green/20 rounded-xl flex items-center justify-center shrink-0">
                <span className="text-workana-green">✓</span>
              </div>
              <span>Contrata freelancers verificados y confiables</span>
            </div>
            <div className="flex items-center gap-3 text-gray-300">
              <div className="w-10 h-10 bg-workana-green/20 rounded-xl flex items-center justify-center shrink-0">
                <span className="text-workana-green">✓</span>
              </div>
              <span>Pagos seguros y protección en cada proyecto</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md animate-fade-in-up">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-workana-green rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">W</span>
              </div>
              <span className="text-2xl font-bold text-workana-gray-900">
                Work<span className="text-workana-green">ana</span>
              </span>
            </Link>
          </div>

          <h1 className="text-3xl font-extrabold text-workana-gray-900 mb-2">
            Iniciar Sesión
          </h1>
          <p className="text-workana-gray-600 mb-8">
            Ingresa tus credenciales para acceder a tu cuenta
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 animate-fade-in text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-semibold text-workana-gray-700 mb-2"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-workana"
                placeholder="tu@email.com"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-workana-gray-700 mb-2"
              >
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-workana"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-workana w-full !py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Ingresando...
                </span>
              ) : (
                "Iniciar Sesión"
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-workana-gray-600">
              ¿No tienes cuenta?{" "}
              <Link
                href="/register"
                className="text-workana-green font-semibold hover:underline"
              >
                Regístrate gratis
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
