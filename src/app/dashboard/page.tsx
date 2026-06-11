import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const user = session.user as { name?: string; email?: string; role?: string };
  const isClient = user.role === "CLIENT";

  return (
    <main className="min-h-screen bg-workana-gray-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-workana-dark via-workana-dark-2 to-workana-navy rounded-3xl p-8 md:p-12 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-workana-green/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3">
              ¡Hola, {user.name}! 👋
            </h1>
            <p className="text-gray-300 text-lg mb-2">
              {isClient
                ? "Gestiona tus proyectos y encuentra al freelancer ideal."
                : "Encuentra proyectos que se ajusten a tus habilidades."}
            </p>
            <span className="inline-flex items-center gap-2 bg-workana-green/20 border border-workana-green/30 text-workana-green px-4 py-1.5 rounded-full text-sm font-medium mt-2">
              {isClient ? "🏢 Cliente" : "💼 Freelancer"}
            </span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {isClient ? (
            <>
              <div className="bg-white rounded-2xl p-6 card-hover shadow-sm">
                <div className="text-3xl mb-4">📋</div>
                <h3 className="text-lg font-bold text-workana-gray-900 mb-2">
                  Publicar Proyecto
                </h3>
                <p className="text-workana-gray-600 text-sm mb-4">
                  Describe tu proyecto y recibe propuestas de freelancers.
                </p>
                <span className="text-workana-green font-semibold text-sm cursor-pointer hover:underline">
                  Próximamente →
                </span>
              </div>
              <div className="bg-white rounded-2xl p-6 card-hover shadow-sm">
                <div className="text-3xl mb-4">👥</div>
                <h3 className="text-lg font-bold text-workana-gray-900 mb-2">
                  Buscar Freelancers
                </h3>
                <p className="text-workana-gray-600 text-sm mb-4">
                  Explora perfiles de profesionales verificados.
                </p>
                <span className="text-workana-green font-semibold text-sm cursor-pointer hover:underline">
                  Próximamente →
                </span>
              </div>
              <div className="bg-white rounded-2xl p-6 card-hover shadow-sm">
                <div className="text-3xl mb-4">📊</div>
                <h3 className="text-lg font-bold text-workana-gray-900 mb-2">
                  Mis Proyectos
                </h3>
                <p className="text-workana-gray-600 text-sm mb-4">
                  Gestiona el progreso de tus proyectos activos.
                </p>
                <span className="text-workana-green font-semibold text-sm cursor-pointer hover:underline">
                  Próximamente →
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="bg-white rounded-2xl p-6 card-hover shadow-sm">
                <div className="text-3xl mb-4">🔍</div>
                <h3 className="text-lg font-bold text-workana-gray-900 mb-2">
                  Buscar Proyectos
                </h3>
                <p className="text-workana-gray-600 text-sm mb-4">
                  Encuentra proyectos que se ajusten a tu perfil.
                </p>
                <span className="text-workana-green font-semibold text-sm cursor-pointer hover:underline">
                  Próximamente →
                </span>
              </div>
              <div className="bg-white rounded-2xl p-6 card-hover shadow-sm">
                <div className="text-3xl mb-4">📝</div>
                <h3 className="text-lg font-bold text-workana-gray-900 mb-2">
                  Mis Propuestas
                </h3>
                <p className="text-workana-gray-600 text-sm mb-4">
                  Revisa el estado de tus propuestas enviadas.
                </p>
                <span className="text-workana-green font-semibold text-sm cursor-pointer hover:underline">
                  Próximamente →
                </span>
              </div>
              <div className="bg-white rounded-2xl p-6 card-hover shadow-sm">
                <div className="text-3xl mb-4">⭐</div>
                <h3 className="text-lg font-bold text-workana-gray-900 mb-2">
                  Mi Perfil
                </h3>
                <p className="text-workana-gray-600 text-sm mb-4">
                  Actualiza tus habilidades y portafolio.
                </p>
                <span className="text-workana-green font-semibold text-sm cursor-pointer hover:underline">
                  Próximamente →
                </span>
              </div>
            </>
          )}
        </div>

        {/* Info Card */}
        <div className="bg-workana-green-light border border-workana-green/20 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="text-2xl">💡</div>
            <div>
              <h4 className="font-bold text-workana-gray-900 mb-1">
                Sprint 1 completado
              </h4>
              <p className="text-workana-gray-600 text-sm">
                La autenticación y el registro de usuarios están configurados. En los
                siguientes sprints se añadirán las funcionalidades de publicación
                de proyectos, propuestas, contratación y mensajería.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
