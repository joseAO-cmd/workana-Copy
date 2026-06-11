import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user || !session.user.email) {
    redirect("/login");
  }

  const dbUser = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      profile: true,
      projects: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          bids: true,
        },
      },
      bids: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          project: {
            include: {
              client: true,
            },
          },
        },
      },
    },
  });

  if (!dbUser) {
    redirect("/login");
  }

  const isClient = dbUser.role === "CLIENT";

  // Calculate profile completion
  let completionPoints = 0;
  let totalPoints = 3;
  if (dbUser.name) completionPoints++;
  if (dbUser.profile?.title) completionPoints++;
  if (dbUser.profile?.bio) completionPoints++;
  if (!isClient) {
    totalPoints += 2;
    if (dbUser.profile?.hourlyRate) completionPoints++;
    if (dbUser.profile?.skills && dbUser.profile.skills.length > 0) completionPoints++;
  }
  const completionPercentage = Math.round((completionPoints / totalPoints) * 100);

  // Client stats
  const clientProjectsCount = dbUser.projects.length;
  const clientBidsReceivedCount = dbUser.projects.reduce((sum, p) => sum + p.bids.length, 0);

  // Freelancer stats
  const freelancerBidsCount = dbUser.bids.length;
  const freelancerHiredProjectsCount = await prisma.project.count({
    where: { freelancerId: dbUser.id },
  });

  // Fetch some open projects to suggest to Freelancers
  const recentOpenProjects = !isClient
    ? await prisma.project.findMany({
        where: { status: "OPEN" },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: {
          client: true,
        },
      })
    : [];

  return (
    <main className="min-h-screen bg-workana-gray-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-workana-dark via-workana-dark-2 to-workana-navy rounded-3xl p-8 md:p-12 mb-8 relative overflow-hidden shadow-lg">
          <div className="absolute top-0 right-0 w-64 h-64 bg-workana-green/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl animate-float" />
          <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3">
              ¡Hola, {dbUser.name || "Usuario"}! 👋
            </h1>
            <p className="text-gray-300 text-lg mb-4">
              {isClient
                ? "Gestiona tus publicaciones, revisa las propuestas de freelancers e impulsa tus proyectos."
                : "Explora nuevas oportunidades de trabajo o da seguimiento a tus propuestas activas."}
            </p>
            <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold border ${
              isClient 
                ? "bg-workana-blue/20 border-workana-blue/30 text-white" 
                : "bg-workana-green/20 border-workana-green/30 text-workana-green"
            }`}>
              {isClient ? "🏢 Cliente" : "💼 Freelancer"}
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {isClient ? (
            <>
              <div className="bg-white rounded-2xl p-6 shadow-sm flex items-center gap-5">
                <div className="w-12 h-12 bg-workana-green/15 text-workana-green-dark rounded-xl flex items-center justify-center text-2xl shrink-0 font-bold">📋</div>
                <div>
                  <div className="text-3xl font-extrabold text-workana-gray-900">{clientProjectsCount}</div>
                  <div className="text-sm text-workana-gray-600 font-medium">Proyectos Publicados</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm flex items-center gap-5">
                <div className="w-12 h-12 bg-workana-green/15 text-workana-green-dark rounded-xl flex items-center justify-center text-2xl shrink-0 font-bold">✉️</div>
                <div>
                  <div className="text-3xl font-extrabold text-workana-gray-900">{clientBidsReceivedCount}</div>
                  <div className="text-sm text-workana-gray-600 font-medium">Propuestas Recibidas</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm flex items-center gap-5">
                <div className="w-12 h-12 bg-workana-green/15 text-workana-green-dark rounded-xl flex items-center justify-center text-2xl shrink-0 font-bold">💵</div>
                <div>
                  <div className="text-3xl font-extrabold text-workana-gray-900">$0.00</div>
                  <div className="text-sm text-workana-gray-600 font-medium">Inversión Total (USD)</div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="bg-white rounded-2xl p-6 shadow-sm flex items-center gap-5">
                <div className="w-12 h-12 bg-workana-green/15 text-workana-green-dark rounded-xl flex items-center justify-center text-2xl shrink-0 font-bold">✉️</div>
                <div>
                  <div className="text-3xl font-extrabold text-workana-gray-900">{freelancerBidsCount}</div>
                  <div className="text-sm text-workana-gray-600 font-medium">Propuestas Enviadas</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm flex items-center gap-5">
                <div className="w-12 h-12 bg-workana-green/15 text-workana-green-dark rounded-xl flex items-center justify-center text-2xl shrink-0 font-bold">💼</div>
                <div>
                  <div className="text-3xl font-extrabold text-workana-gray-900">{freelancerHiredProjectsCount}</div>
                  <div className="text-sm text-workana-gray-600 font-medium">Proyectos Activos</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-sm flex items-center gap-5">
                <div className="w-12 h-12 bg-workana-green/15 text-workana-green-dark rounded-xl flex items-center justify-center text-2xl shrink-0 font-bold">💰</div>
                <div>
                  <div className="text-3xl font-extrabold text-workana-gray-900">$0.00</div>
                  <div className="text-sm text-workana-gray-600 font-medium">Ingresos Estimados (USD)</div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Dashboard Content split */}
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Main Content Area (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            
            {isClient ? (
              // CLIENT VIEW
              <div className="bg-white rounded-3xl p-8 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-workana-gray-900">Mis Proyectos Recientes</h2>
                  <Link href="/projects/create" className="text-sm font-semibold text-workana-green hover:underline">
                    Publicar Nuevo Proyecto +
                  </Link>
                </div>

                {dbUser.projects.length > 0 ? (
                  <div className="space-y-4">
                    {dbUser.projects.map((proj) => (
                      <div key={proj.id} className="border border-workana-gray-200 rounded-2xl p-5 hover:border-workana-green transition-all">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-workana-gray-900 hover:text-workana-green cursor-pointer">{proj.title}</h3>
                          <span className="text-sm font-bold text-workana-green">${proj.budget} USD</span>
                        </div>
                        <p className="text-sm text-workana-gray-600 line-clamp-2 mb-3">{proj.description}</p>
                        <div className="flex justify-between items-center text-xs text-workana-gray-500 font-semibold">
                          <span>Categoría: {proj.category}</span>
                          <span className="bg-workana-green/10 text-workana-green px-2 py-0.5 rounded">
                            {proj.bids.length} propuestas
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-5xl mb-4">📋</div>
                    <p className="text-workana-gray-600 mb-4">Aún no has publicado ningún proyecto.</p>
                    <Link href="/projects/create" className="btn-workana !py-2 !px-6 text-sm inline-block">
                      Publica tu primer proyecto
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              // FREELANCER VIEW
              <>
                <div className="bg-white rounded-3xl p-8 shadow-sm">
                  <h2 className="text-xl font-bold text-workana-gray-900 mb-6">Proyectos que te pueden interesar</h2>
                  
                  {recentOpenProjects.length > 0 ? (
                    <div className="space-y-4">
                      {recentOpenProjects.map((proj) => (
                        <div key={proj.id} className="border border-workana-gray-200 rounded-2xl p-5 hover:border-workana-green transition-all">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-workana-gray-900 hover:text-workana-green cursor-pointer">{proj.title}</h3>
                            <span className="text-sm font-bold text-workana-green">${proj.budget} USD</span>
                          </div>
                          <p className="text-sm text-workana-gray-600 line-clamp-2 mb-3">{proj.description}</p>
                          <div className="flex justify-between items-center text-xs text-workana-gray-500 font-semibold">
                            <span>Cliente: {proj.client.name}</span>
                            <span className="bg-workana-green/10 text-workana-green-dark px-2.5 py-1 rounded-full text-xs">
                              {proj.category}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="text-5xl mb-4">🔍</div>
                      <p className="text-workana-gray-600 mb-2">No hay proyectos abiertos disponibles en este momento.</p>
                      <p className="text-xs text-workana-gray-500">Pronto aparecerán publicaciones de clientes aquí.</p>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-3xl p-8 shadow-sm">
                  <h2 className="text-xl font-bold text-workana-gray-900 mb-6">Mis Propuestas Recientes</h2>
                  
                  {dbUser.bids.length > 0 ? (
                    <div className="space-y-4">
                      {dbUser.bids.map((bid) => (
                        <div key={bid.id} className="border border-workana-gray-200 rounded-2xl p-5">
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-workana-gray-900 text-sm">{bid.project.title}</h4>
                            <span className="text-xs font-bold text-workana-green">${bid.amount} USD</span>
                          </div>
                          <p className="text-xs text-workana-gray-600 line-clamp-2 mb-3">{bid.proposalText}</p>
                          <div className="flex justify-between items-center text-[10px] text-workana-gray-500 font-semibold">
                            <span>Días de entrega: {bid.deliveryDays}</span>
                            <span className={`px-2 py-0.5 rounded capitalize font-bold ${
                              bid.status === "ACCEPTED" 
                                ? "bg-green-100 text-green-700" 
                                : bid.status === "REJECTED" 
                                ? "bg-red-100 text-red-700" 
                                : "bg-yellow-100 text-yellow-700"
                            }`}>
                              {bid.status.toLowerCase()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-workana-gray-500 text-center py-6">No has enviado propuestas todavía.</p>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Right Sidebar Area (1/3 width) */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Profile widget */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-workana-gray-900 mb-4 border-b border-workana-gray-100 pb-2">Mi Perfil</h3>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 bg-gradient-to-tr from-workana-green to-workana-blue text-white font-extrabold text-xl rounded-full flex items-center justify-center shadow">
                  {dbUser.name ? dbUser.name.substring(0, 2).toUpperCase() : "U"}
                </div>
                <div>
                  <h4 className="font-bold text-workana-gray-900 text-sm">{dbUser.name || "Usuario"}</h4>
                  <p className="text-xs text-workana-gray-600">{dbUser.profile?.title || "Sin título definido"}</p>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-workana-gray-600">Completado</span>
                  <span className="text-workana-green">{completionPercentage}%</span>
                </div>
                <div className="w-full bg-workana-gray-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-workana-green h-full" style={{ width: `${completionPercentage}%` }} />
                </div>
              </div>

              <Link href="/profile" className="btn-workana-outline w-full text-center text-sm !py-2.5 inline-block">
                Configurar Perfil
              </Link>
            </div>

            {/* Quick action buttons sidebar */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-workana-gray-900 mb-4 border-b border-workana-gray-100 pb-2">Acciones Rápidas</h3>
              <div className="space-y-3">
                {isClient ? (
                  <>
                    <Link href="/projects/create" className="flex items-center justify-between p-3 rounded-xl hover:bg-workana-gray-100 transition-colors border border-workana-gray-200">
                      <span className="text-sm font-semibold text-workana-gray-700">Publicar Proyecto</span>
                      <span className="text-workana-green font-bold">→</span>
                    </Link>
                    <Link href="/profile" className="flex items-center justify-between p-3 rounded-xl hover:bg-workana-gray-100 transition-colors border border-workana-gray-200">
                      <span className="text-sm font-semibold text-workana-gray-700">Mi Perfil Empresa</span>
                      <span className="text-workana-green font-bold">→</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/projects" className="flex items-center justify-between p-3 rounded-xl hover:bg-workana-gray-100 transition-colors border border-workana-gray-200">
                      <span className="text-sm font-semibold text-workana-gray-700">Buscar Proyectos</span>
                      <span className="text-workana-green font-bold">→</span>
                    </Link>
                    <Link href="/profile" className="flex items-center justify-between p-3 rounded-xl hover:bg-workana-gray-100 transition-colors border border-workana-gray-200">
                      <span className="text-sm font-semibold text-workana-gray-700">Gestionar Habilidades</span>
                      <span className="text-workana-green font-bold">→</span>
                    </Link>
                  </>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>
    </main>
  );
}
