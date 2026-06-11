"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

const POPULAR_SKILLS = [
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "PostgreSQL",
  "Tailwind CSS",
  "Figma",
  "JavaScript",
  "Python",
  "UI/UX Design",
  "Redacción",
  "SEO",
];

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [hourlyRate, setHourlyRate] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch("/api/profile");
        if (!res.ok) {
          throw new Error("No se pudo cargar el perfil");
        }
        const data = await res.json();
        setName(data.user?.name || "");
        setTitle(data.profile?.title || "");
        setBio(data.profile?.bio || "");
        setHourlyRate(data.profile?.hourlyRate ? String(data.profile.hourlyRate) : "");
        setSkills(data.profile?.skills || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error al cargar datos");
      } finally {
        setLoading(false);
      }
    };

    if (session) {
      fetchProfile();
    }
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const rate = hourlyRate ? parseFloat(hourlyRate) : null;
      if (rate !== null && (isNaN(rate) || rate < 0)) {
        throw new Error("La tarifa por hora debe ser un número válido mayor o igual a 0");
      }

      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          title,
          bio,
          skills,
          hourlyRate: rate,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al actualizar perfil");
      }

      setSuccess("¡Perfil actualizado con éxito!");
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar el perfil");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSkill = (skill: string) => {
    if (skills.includes(skill)) {
      setSkills(skills.filter((s) => s !== skill));
    } else {
      setSkills([...skills, skill]);
    }
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSkill = customSkill.trim();
    if (cleanSkill && !skills.includes(cleanSkill)) {
      setSkills([...skills, cleanSkill]);
      setCustomSkill("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  if (status === "loading" || loading) {
    return (
      <main className="min-h-screen bg-workana-gray-100 flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-workana-green border-t-transparent rounded-full" />
      </main>
    );
  }

  const userRole = (session?.user as { role?: string })?.role || "FREELANCER";
  const isFreelancer = userRole === "FREELANCER";

  // Calculate profile completion
  let completionPoints = 0;
  let totalPoints = 3;
  if (name) completionPoints++;
  if (title) completionPoints++;
  if (bio) completionPoints++;
  if (isFreelancer) {
    totalPoints += 2;
    if (hourlyRate) completionPoints++;
    if (skills.length > 0) completionPoints++;
  }
  const completionPercentage = Math.round((completionPoints / totalPoints) * 100);

  return (
    <main className="min-h-screen bg-workana-gray-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Left Panel - Profile Card & Completion */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm text-center">
              <div className="w-24 h-24 bg-gradient-to-tr from-workana-green to-workana-blue text-white font-extrabold text-3xl rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                {name ? name.substring(0, 2).toUpperCase() : "U"}
              </div>
              <h2 className="text-xl font-bold text-workana-gray-900">{name || "Usuario"}</h2>
              <p className="text-sm text-workana-gray-500 mb-3">{session?.user?.email}</p>
              
              <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                isFreelancer 
                  ? "bg-workana-green-light text-workana-green-dark border border-workana-green/20" 
                  : "bg-workana-blue/10 text-workana-blue border border-workana-blue/20"
              }`}>
                {isFreelancer ? "💼 Freelancer" : "🏢 Cliente"}
              </span>

              <div className="mt-8 pt-6 border-t border-workana-gray-100">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-workana-gray-600 font-medium">Perfil completado</span>
                  <span className="text-workana-green font-bold">{completionPercentage}%</span>
                </div>
                <div className="w-full bg-workana-gray-200 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-workana-green h-full transition-all duration-500" 
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-workana-gray-900 mb-3">Consejos para tu Perfil</h3>
              <ul className="space-y-3 text-sm text-workana-gray-600">
                <li className="flex gap-2">
                  <span className="text-workana-green">💡</span>
                  <span>Escribe una biografía detallada para inspirar confianza.</span>
                </li>
                {isFreelancer ? (
                  <>
                    <li className="flex gap-2">
                      <span className="text-workana-green">💡</span>
                      <span>Coloca una tarifa competitiva de acuerdo a tu mercado.</span>
                    </li>
                    <li className="flex gap-2">
                      <span className="text-workana-green">💡</span>
                      <span>Agrega al menos 3 habilidades clave para que los clientes te encuentren.</span>
                    </li>
                  </>
                ) : (
                  <li className="flex gap-2">
                    <span className="text-workana-green">💡</span>
                    <span>Define la descripción de tu empresa para atraer mejor talento.</span>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Right Panel - Edit Form */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-sm">
              <h1 className="text-2xl font-extrabold text-workana-gray-900 mb-6 border-b border-workana-gray-100 pb-4">
                Mi Perfil
              </h1>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm animate-fade-in">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-workana-green-light border border-workana-green/20 text-workana-green-dark px-4 py-3 rounded-xl mb-6 text-sm font-semibold animate-fade-in">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="form-name" className="block text-sm font-semibold text-workana-gray-700 mb-2">
                      Nombre completo
                    </label>
                    <input
                      id="form-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-workana"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="form-title" className="block text-sm font-semibold text-workana-gray-700 mb-2">
                      {isFreelancer ? "Título profesional" : "Cargo / Nombre de Empresa"}
                    </label>
                    <input
                      id="form-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="input-workana"
                      placeholder={isFreelancer ? "Ej. Desarrollador Fullstack React" : "Ej. CEO en TechSolutions"}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="form-bio" className="block text-sm font-semibold text-workana-gray-700 mb-2">
                    {isFreelancer ? "Biografía profesional" : "Descripción de la Empresa / Negocio"}
                  </label>
                  <textarea
                    id="form-bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={5}
                    className="input-workana min-h-[120px] resize-y"
                    placeholder={
                      isFreelancer
                        ? "Cuéntanos sobre tu experiencia, tecnologías preferidas y lo que te apasiona..."
                        : "Describe a qué se dedica tu empresa, proyectos comunes y qué tipo de profesionales buscas..."
                    }
                  />
                </div>

                {isFreelancer && (
                  <div className="border-t border-workana-gray-100 pt-6 space-y-6">
                    <h3 className="text-lg font-bold text-workana-gray-900 mb-2">Datos de Freelancer</h3>
                    
                    <div className="max-w-xs">
                      <label htmlFor="form-rate" className="block text-sm font-semibold text-workana-gray-700 mb-2">
                        Tarifa por Hora (USD)
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-workana-gray-500 font-bold">$</span>
                        <input
                          id="form-rate"
                          type="number"
                          value={hourlyRate}
                          onChange={(e) => setHourlyRate(e.target.value)}
                          className="input-workana !pl-8"
                          placeholder="20"
                          min="0"
                          step="0.01"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-workana-gray-700 mb-2">
                        Habilidades
                      </label>
                      
                      {/* Active skills */}
                      {skills.length > 0 ? (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {skills.map((skill) => (
                            <span
                              key={skill}
                              className="inline-flex items-center gap-1 bg-workana-green text-white font-medium text-xs rounded-full px-3 py-1.5 shadow-sm"
                            >
                              {skill}
                              <button
                                type="button"
                                onClick={() => handleRemoveSkill(skill)}
                                className="font-bold hover:text-red-200 transition-colors ml-1"
                              >
                                ✕
                              </button>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-workana-gray-500 mb-4">Aún no has agregado habilidades.</p>
                      )}

                      {/* Custom skill add */}
                      <div className="flex gap-2 max-w-sm mb-4">
                        <input
                          type="text"
                          value={customSkill}
                          onChange={(e) => setCustomSkill(e.target.value)}
                          className="input-workana !py-2 !px-4 text-sm"
                          placeholder="Agregar habilidad personalizada"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomSkill}
                          className="btn-workana !py-2 !px-4 text-sm"
                        >
                          Añadir
                        </button>
                      </div>

                      {/* Popular skills toggle */}
                      <p className="text-xs text-workana-gray-600 font-medium mb-2">Sugerencias populares:</p>
                      <div className="flex flex-wrap gap-2">
                        {POPULAR_SKILLS.map((skill) => {
                          const isActive = skills.includes(skill);
                          return (
                            <button
                              key={skill}
                              type="button"
                              onClick={() => handleToggleSkill(skill)}
                              className={`text-xs font-semibold rounded-full px-3 py-1.5 border transition-all ${
                                isActive
                                  ? "bg-workana-green/15 text-workana-green-dark border-workana-green"
                                  : "bg-white text-workana-gray-600 border-workana-gray-200 hover:border-workana-gray-300"
                              }`}
                            >
                              {isActive ? "✓ " : "+ "}
                              {skill}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                <div className="border-t border-workana-gray-100 pt-6 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-workana disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? "Guardando..." : "Guardar Cambios"}
                  </button>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
