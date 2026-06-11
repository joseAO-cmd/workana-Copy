import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface PublicProfilePageProps {
  params: Promise<{ id: string }>;
}

export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      profile: true,
      projects: {
        where: { status: "OPEN" },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!user) {
    notFound();
  }

  const isFreelancer = user.role === "FREELANCER";
  const name = user.name || "Usuario";
  const title = user.profile?.title || (isFreelancer ? "Freelancer Independiente" : "Cliente");
  const bio = user.profile?.bio || "Sin descripción proporcionada aún.";
  const skills = user.profile?.skills || [];
  const rate = user.profile?.hourlyRate;

  // Mock portfolio projects for Freelancers to make the MVP look rich and professional
  const mockPortfolio = [
    {
      title: "Desarrollo de E-commerce Premium",
      category: "Desarrollo Web",
      image: "🌐",
      desc: "Implementación completa de tienda virtual con pasarela de pagos integrada y panel de administración.",
    },
    {
      title: "Rediseño de App de Logística",
      category: "UI/UX & Mobile",
      image: "📱",
      desc: "Optimización de experiencia de usuario y flujos de navegación para transportistas en LATAM.",
    },
    {
      title: "Estrategia de Growth Marketing SaaS",
      category: "Marketing Digital",
      image: "📈",
      desc: "Campaña de adquisición de usuarios aumentando el CTR en un 45% y reduciendo el CAC.",
    },
  ];

  return (
    <main className="min-h-screen bg-workana-gray-100">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden mb-8">
          
          {/* Header Banner */}
          <div className="h-48 bg-gradient-to-r from-workana-dark via-workana-dark-2 to-workana-navy relative">
            <div className="absolute top-4 right-4 bg-white/10 backdrop-blur text-white px-3 py-1 rounded-full text-xs font-semibold">
              Perfil Público
            </div>
          </div>

          {/* Profile Basic Info */}
          <div className="px-8 pb-8 relative">
            <div className="flex flex-col md:flex-row md:items-end justify-between -mt-16 mb-6 gap-4">
              <div className="flex flex-col md:flex-row items-center md:items-end gap-5">
                <div className="w-32 h-32 bg-gradient-to-tr from-workana-green to-workana-blue text-white font-extrabold text-4xl rounded-2xl flex items-center justify-center shadow-lg border-4 border-white shrink-0">
                  {name.substring(0, 2).toUpperCase()}
                </div>
                <div className="text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-2.5 mb-1">
                    <h1 className="text-2xl font-extrabold text-workana-gray-900">{name}</h1>
                    <span className={`inline-block px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      isFreelancer 
                        ? "bg-workana-green-light text-workana-green-dark border border-workana-green/20" 
                        : "bg-workana-blue/10 text-workana-blue border border-workana-blue/20"
                    }`}>
                      {isFreelancer ? "Freelancer" : "Cliente"}
                    </span>
                  </div>
                  <p className="text-workana-gray-600 font-semibold">{title}</p>
                </div>
              </div>

              {isFreelancer && rate !== null && (
                <div className="bg-workana-green-light border border-workana-green/20 rounded-2xl p-4 text-center shrink-0 self-center md:self-auto">
                  <div className="text-xs text-workana-gray-600 font-bold uppercase tracking-wider">Tarifa por Hora</div>
                  <div className="text-2xl font-extrabold text-workana-green-dark">${rate} USD</div>
                </div>
              )}
            </div>

            {/* Profile Bio / Body */}
            <div className="grid md:grid-cols-3 gap-8 border-t border-workana-gray-100 pt-8">
              
              {/* Left Column - Details/Tags */}
              <div className="md:col-span-1 space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-workana-gray-900 uppercase tracking-wider mb-3">Contacto</h3>
                  <div className="bg-workana-gray-100 rounded-xl p-4 space-y-2 text-sm text-workana-gray-600 font-semibold">
                    <div className="flex items-center gap-2">
                      <span>✉️</span>
                      <span className="truncate">{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>📅</span>
                      <span>Miembro desde {new Date(user.createdAt).toLocaleDateString("es-ES", { year: "numeric", month: "long" })}</span>
                    </div>
                  </div>
                </div>

                {isFreelancer && skills.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-workana-gray-900 uppercase tracking-wider mb-3">Habilidades</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="bg-workana-green-light text-workana-green-dark border border-workana-green/20 text-xs font-semibold rounded-full px-3 py-1"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Experience / About me */}
              <div className="md:col-span-2 space-y-8">
                <div>
                  <h3 className="text-lg font-bold text-workana-gray-900 mb-3">
                    {isFreelancer ? "Sobre Mí" : "Acerca de la Empresa"}
                  </h3>
                  <p className="text-workana-gray-600 leading-relaxed whitespace-pre-line">{bio}</p>
                </div>

                {isFreelancer ? (
                  // Freelancer Portfolio Grid
                  <div>
                    <h3 className="text-lg font-bold text-workana-gray-900 mb-4">Portafolio / Proyectos</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {mockPortfolio.map((port, idx) => (
                        <div key={idx} className="border border-workana-gray-200 rounded-2xl p-5 hover:border-workana-green transition-all bg-workana-gray-100/30">
                          <div className="text-3xl mb-3">{port.image}</div>
                          <span className="text-[10px] font-extrabold text-workana-green uppercase tracking-wider">{port.category}</span>
                          <h4 className="font-bold text-workana-gray-900 text-sm mt-1 mb-2">{port.title}</h4>
                          <p className="text-xs text-workana-gray-600 leading-relaxed">{port.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  // Client Published Projects list
                  <div>
                    <h3 className="text-lg font-bold text-workana-gray-900 mb-4">Proyectos Publicados Activos</h3>
                    {user.projects.length > 0 ? (
                      <div className="space-y-4">
                        {user.projects.map((proj) => (
                          <div key={proj.id} className="border border-workana-gray-200 rounded-2xl p-5 hover:border-workana-green transition-all bg-workana-gray-100/30">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-workana-gray-900 hover:text-workana-green cursor-pointer text-sm">{proj.title}</h4>
                              <span className="text-xs font-bold text-workana-green">${proj.budget} USD</span>
                            </div>
                            <p className="text-xs text-workana-gray-600 line-clamp-2 mb-3">{proj.description}</p>
                            <span className="bg-workana-green/10 text-workana-green-dark px-2.5 py-0.5 rounded text-[10px] font-bold">
                              {proj.category}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-workana-gray-500 italic">No hay proyectos activos publicados por este cliente en este momento.</p>
                    )}
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>

        {/* Back Link */}
        <div className="text-center">
          <Link href="/dashboard" className="text-sm font-semibold text-workana-green hover:underline">
            ← Volver al Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
