import Link from "next/link";
import Navbar from "@/components/Navbar";

const categories = [
  { name: "Desarrollo Web", icon: "🌐", count: 1250 },
  { name: "Diseño Gráfico", icon: "🎨", count: 890 },
  { name: "Marketing Digital", icon: "📈", count: 720 },
  { name: "Redacción", icon: "✍️", count: 650 },
  { name: "Desarrollo Móvil", icon: "📱", count: 480 },
  { name: "Video & Animación", icon: "🎬", count: 350 },
  { name: "Traducción", icon: "🌍", count: 290 },
  { name: "Soporte IT", icon: "💻", count: 410 },
];

const steps = [
  {
    number: "01",
    title: "Publica tu Proyecto",
    description:
      "Describe lo que necesitas, define tu presupuesto y recibe propuestas de freelancers calificados.",
    icon: "📋",
  },
  {
    number: "02",
    title: "Elige al Mejor",
    description:
      "Compara perfiles, portafolios y reviews. Selecciona al profesional ideal para tu proyecto.",
    icon: "⭐",
  },
  {
    number: "03",
    title: "Trabaja con Confianza",
    description:
      "Colabora en tiempo real, realiza seguimiento del avance y paga de forma segura al finalizar.",
    icon: "🤝",
  },
];

const stats = [
  { value: "2M+", label: "Freelancers" },
  { value: "500K+", label: "Proyectos" },
  { value: "98%", label: "Satisfacción" },
  { value: "30+", label: "Países" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-workana-dark via-workana-dark-2 to-workana-navy" />
        {/* Decorative circles */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-workana-green/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-workana-blue/10 rounded-full blur-3xl animate-float delay-500" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-up">
              <div className="inline-flex items-center gap-2 bg-workana-green/10 border border-workana-green/20 rounded-full px-4 py-2 mb-6">
                <span className="w-2 h-2 bg-workana-green rounded-full animate-pulse" />
                <span className="text-workana-green text-sm font-medium">
                  La plataforma #1 de freelance en LATAM
                </span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
                Contrata talento
                <br />
                <span className="gradient-text">freelance</span> sin
                <br />
                complicaciones
              </h1>
              <p className="text-lg text-gray-300 mb-8 max-w-lg leading-relaxed">
                Conectamos empresas con los mejores profesionales independientes
                de Latinoamérica. Publica tu proyecto o encuentra oportunidades
                que se ajusten a tu perfil.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/register"
                  className="btn-workana text-center text-lg !py-4 !px-8"
                >
                  Comenzar Ahora — Es Gratis
                </Link>
                <Link
                  href="#como-funciona"
                  className="btn-workana-outline !border-white/30 !text-white hover:!bg-white/10 hover:!text-white text-center text-lg !py-4 !px-8"
                >
                  Cómo Funciona
                </Link>
              </div>
            </div>

            {/* Stats Card */}
            <div className="hidden lg:block animate-fade-in-up delay-300">
              <div className="glass rounded-3xl p-8 shadow-2xl">
                <div className="grid grid-cols-2 gap-6">
                  {stats.map((stat, index) => (
                    <div key={index} className="text-center p-4">
                      <div className="text-3xl font-extrabold text-workana-green mb-1">
                        {stat.value}
                      </div>
                      <div className="text-sm text-workana-gray-600 font-medium">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-6 border-t border-workana-gray-200">
                  <p className="text-center text-workana-gray-600 text-sm">
                    Miles de empresas y freelancers confían en nosotros cada día
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="py-24 bg-workana-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-workana-gray-900 mb-4">
              ¿Cómo <span className="gradient-text">funciona</span>?
            </h2>
            <p className="text-lg text-workana-gray-600 max-w-2xl mx-auto">
              En tres simples pasos puedes comenzar a trabajar con los mejores
              profesionales o encontrar tu próximo proyecto.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-8 card-hover shadow-sm relative group"
              >
                <div className="absolute top-6 right-6 text-5xl font-extrabold text-workana-gray-100 group-hover:text-workana-green-light transition-colors">
                  {step.number}
                </div>
                <div className="text-4xl mb-6">{step.icon}</div>
                <h3 className="text-xl font-bold text-workana-gray-900 mb-3">
                  {step.title}
                </h3>
                <p className="text-workana-gray-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categorias" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-workana-gray-900 mb-4">
              Explora por{" "}
              <span className="gradient-text">categoría</span>
            </h2>
            <p className="text-lg text-workana-gray-600 max-w-2xl mx-auto">
              Encuentra profesionales expertos en cada área o proyectos que se
              ajusten a tus habilidades.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat, index) => (
              <div
                key={index}
                className="group bg-workana-gray-100 hover:bg-workana-green rounded-2xl p-6 text-center card-hover cursor-pointer"
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">
                  {cat.icon}
                </div>
                <h3 className="font-semibold text-workana-gray-800 group-hover:text-white transition-colors mb-1">
                  {cat.name}
                </h3>
                <p className="text-sm text-workana-gray-500 group-hover:text-white/80 transition-colors">
                  {cat.count.toLocaleString()} proyectos
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-workana-green to-workana-green-dark" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">
            ¿Listo para empezar?
          </h2>
          <p className="text-lg text-white/80 mb-10 max-w-2xl mx-auto">
            Únete a miles de profesionales y empresas que ya están trabajando
            juntos en Workana.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register?role=FREELANCER"
              className="bg-white text-workana-green font-bold py-4 px-8 rounded-xl text-lg hover:bg-workana-gray-100 transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              Soy Freelancer
            </Link>
            <Link
              href="/register?role=CLIENT"
              className="bg-white/10 text-white border-2 border-white/30 font-bold py-4 px-8 rounded-xl text-lg hover:bg-white/20 transition-all hover:-translate-y-1"
            >
              Quiero Contratar
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-workana-dark py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-workana-green rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">W</span>
                </div>
                <span className="text-xl font-bold text-white">
                  Work<span className="text-workana-green">ana</span>
                </span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                La plataforma líder en Latinoamérica para conectar empresas con
                freelancers talentosos.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Para Clientes</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li className="hover:text-workana-green transition-colors cursor-pointer">Publicar Proyecto</li>
                <li className="hover:text-workana-green transition-colors cursor-pointer">Buscar Freelancers</li>
                <li className="hover:text-workana-green transition-colors cursor-pointer">Cómo Funciona</li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Para Freelancers</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li className="hover:text-workana-green transition-colors cursor-pointer">Buscar Proyectos</li>
                <li className="hover:text-workana-green transition-colors cursor-pointer">Crear Perfil</li>
                <li className="hover:text-workana-green transition-colors cursor-pointer">Recursos</li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Compañía</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li className="hover:text-workana-green transition-colors cursor-pointer">Sobre Nosotros</li>
                <li className="hover:text-workana-green transition-colors cursor-pointer">Términos</li>
                <li className="hover:text-workana-green transition-colors cursor-pointer">Privacidad</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center text-gray-500 text-sm">
            <p>© 2026 Workana MVP — Seminario de Software</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
