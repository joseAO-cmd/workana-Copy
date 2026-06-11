"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get("role") === "CLIENT" ? "CLIENT" : "FREELANCER";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState(defaultRole);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Error al registrarse");
        return;
      }

      // Auto login after register
      const loginResult = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (loginResult?.error) {
        router.push("/login");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Error al registrarse. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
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
        Crear Cuenta
      </h1>
      <p className="text-workana-gray-600 mb-8">
        Únete a la comunidad freelance más grande de LATAM
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 animate-fade-in text-sm">
          {error}
        </div>
      )}

      {/* Role Selector */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          type="button"
          onClick={() => setRole("FREELANCER")}
          className={`p-4 rounded-xl border-2 transition-all text-center ${
            role === "FREELANCER"
              ? "border-workana-green bg-workana-green-light"
              : "border-workana-gray-200 bg-white hover:border-workana-gray-300"
          }`}
        >
          <div className="text-2xl mb-2">💼</div>
          <div
            className={`font-semibold text-sm ${
              role === "FREELANCER"
                ? "text-workana-green-dark"
                : "text-workana-gray-700"
            }`}
          >
            Soy Freelancer
          </div>
          <div className="text-xs text-workana-gray-500 mt-1">
            Quiero encontrar proyectos
          </div>
        </button>
        <button
          type="button"
          onClick={() => setRole("CLIENT")}
          className={`p-4 rounded-xl border-2 transition-all text-center ${
            role === "CLIENT"
              ? "border-workana-green bg-workana-green-light"
              : "border-workana-gray-200 bg-white hover:border-workana-gray-300"
          }`}
        >
          <div className="text-2xl mb-2">🏢</div>
          <div
            className={`font-semibold text-sm ${
              role === "CLIENT"
                ? "text-workana-green-dark"
                : "text-workana-gray-700"
            }`}
          >
            Soy Cliente
          </div>
          <div className="text-xs text-workana-gray-500 mt-1">
            Quiero contratar talento
          </div>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-semibold text-workana-gray-700 mb-2"
          >
            Nombre completo
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-workana"
            placeholder="Tu nombre"
            required
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="block text-sm font-semibold text-workana-gray-700 mb-2"
          >
            Email
          </label>
          <input
            id="register-email"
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
            htmlFor="register-password"
            className="block text-sm font-semibold text-workana-gray-700 mb-2"
          >
            Contraseña
          </label>
          <input
            id="register-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-workana"
            placeholder="Mínimo 6 caracteres"
            required
          />
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="block text-sm font-semibold text-workana-gray-700 mb-2"
          >
            Confirmar Contraseña
          </label>
          <input
            id="confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="input-workana"
            placeholder="Repite tu contraseña"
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
              Creando cuenta...
            </span>
          ) : (
            "Crear Cuenta"
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-workana-gray-600">
          ¿Ya tienes cuenta?{" "}
          <Link
            href="/login"
            className="text-workana-green font-semibold hover:underline"
          >
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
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
            Comienza tu carrera{" "}
            <span className="gradient-text">freelance</span> hoy
          </h2>
          <p className="text-gray-300 text-lg leading-relaxed mb-8">
            Más de 2 millones de profesionales ya forman parte de nuestra
            comunidad. ¡Es tu turno!
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
              <div className="text-2xl font-extrabold text-workana-green mb-1">
                500K+
              </div>
              <div className="text-gray-400 text-sm">Proyectos completados</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
              <div className="text-2xl font-extrabold text-workana-green mb-1">
                98%
              </div>
              <div className="text-gray-400 text-sm">Clientes satisfechos</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
              <div className="text-2xl font-extrabold text-workana-green mb-1">
                30+
              </div>
              <div className="text-gray-400 text-sm">Países conectados</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
              <div className="text-2xl font-extrabold text-workana-green mb-1">
                24/7
              </div>
              <div className="text-gray-400 text-sm">Soporte disponible</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto">
        <Suspense
          fallback={
            <div className="flex items-center justify-center">
              <div className="animate-spin h-8 w-8 border-4 border-workana-green border-t-transparent rounded-full" />
            </div>
          }
        >
          <RegisterForm />
        </Suspense>
      </div>
    </div>
  );
}
