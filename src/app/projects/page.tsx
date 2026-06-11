"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Link from "next/link";

const CATEGORIES = [
  "Desarrollo Web & IT",
  "Diseño & Multimedia",
  "Redacción & Traducción",
  "Marketing & Ventas",
  "Soporte Administrativo",
  "Legal & Finanzas",
];

interface Project {
  id: string;
  title: string;
  description: string;
  budget: number;
  category: string;
  createdAt: string;
  client: {
    name: string;
    email: string;
  };
  _count: {
    bids: number;
  };
}

export default function SearchProjectsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");

  // Session validation
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append("search", search);
      if (category) queryParams.append("category", category);
      if (minBudget) queryParams.append("minBudget", minBudget);
      if (maxBudget) queryParams.append("maxBudget", maxBudget);

      const res = await fetch(`/api/projects?${queryParams.toString()}`);
      if (!res.ok) {
        throw new Error("No se pudieron cargar los proyectos");
      }
      const data = await res.json();
      setProjects(data.projects || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al obtener proyectos");
    } finally {
      setLoading(false);
    }
  }, [search, category, minBudget, maxBudget]);

  useEffect(() => {
    if (session) {
      fetchProjects();
    }
  }, [session, fetchProjects]);

  const handleClearFilters = () => {
    setSearch("");
    setCategory("");
    setMinBudget("");
    setMaxBudget("");
  };

  if (status === "loading") {
    return (
      <main className="min-h-screen bg-workana-gray-100 flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-workana-green border-t-transparent rounded-full" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-workana-gray-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        {/* Header */}
        <div className="bg-gradient-to-r from-workana-dark to-workana-dark-2 rounded-3xl p-8 mb-8 text-white relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 w-64 h-64 bg-workana-green/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
          <div className="relative z-10">
            <h1 className="text-3xl font-extrabold mb-2">Buscador de Proyectos 🔍</h1>
            <p className="text-gray-300">
              Encuentra oportunidades que se adapten a tus habilidades y postula con tu mejor propuesta.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6 pb-2 border-b border-workana-gray-100">
                <h2 className="font-bold text-workana-gray-900">Filtros</h2>
                <button
                  onClick={handleClearFilters}
                  className="text-xs font-semibold text-workana-green hover:underline cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-workana-gray-700 mb-2">
                  Categoría
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-workana !py-2 !px-3 text-sm"
                >
                  <option value="">Todas las categorías</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget Range Filter */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-workana-gray-700 mb-2">
                  Presupuesto (USD)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-workana-gray-500 font-bold">$</span>
                    <input
                      type="number"
                      placeholder="Mín"
                      value={minBudget}
                      onChange={(e) => setMinBudget(e.target.value)}
                      className="input-workana !py-2 !pl-6 !pr-2 text-xs"
                      min="0"
                    />
                  </div>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-workana-gray-500 font-bold">$</span>
                    <input
                      type="number"
                      placeholder="Máx"
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(e.target.value)}
                      className="input-workana !py-2 !pl-6 !pr-2 text-xs"
                      min="0"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-workana-gray-900 text-sm mb-3">¿Eres cliente?</h3>
              <p className="text-xs text-workana-gray-600 mb-4">
                Si necesitas contratar profesionales, publica tu propuesta para recibir presupuestos gratis.
              </p>
              <Link
                href="/projects/create"
                className="btn-workana w-full text-center text-xs !py-2.5 inline-block"
              >
                Publicar un Proyecto
              </Link>
            </div>
          </div>

          {/* Projects List Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Search Input Bar */}
            <div className="bg-white rounded-3xl p-4 shadow-sm flex gap-3 items-center">
              <span className="text-xl pl-2 text-workana-gray-400">🔍</span>
              <input
                type="text"
                placeholder="Buscar por título, palabras clave o descripción..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent outline-none text-workana-gray-800 placeholder-workana-gray-500 text-sm font-medium"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm">
                {error}
              </div>
            )}

            {/* Loading Spinner */}
            {loading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin h-8 w-8 border-4 border-workana-green border-t-transparent rounded-full" />
              </div>
            ) : projects.length > 0 ? (
              <div className="space-y-4">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="bg-white rounded-3xl p-6 shadow-sm border border-transparent hover:border-workana-green transition-all"
                  >
                    <div className="flex justify-between items-start gap-4 mb-3">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-workana-green bg-workana-green/10 px-2 py-0.5 rounded">
                          {project.category}
                        </span>
                        <h3 className="font-extrabold text-workana-gray-900 text-lg hover:text-workana-green-dark transition-colors mt-2 cursor-pointer">
                          {project.title}
                        </h3>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-lg font-black text-workana-green">${project.budget} USD</div>
                        <span className="text-[10px] text-workana-gray-500 font-semibold">Presupuesto</span>
                      </div>
                    </div>

                    <p className="text-sm text-workana-gray-600 line-clamp-3 mb-4 leading-relaxed">
                      {project.description}
                    </p>

                    <div className="border-t border-workana-gray-100 pt-4 flex flex-wrap justify-between items-center text-xs text-workana-gray-500 font-semibold gap-2">
                      <div className="flex items-center gap-3">
                        <span>🏢 Cliente: {project.client?.name || "Empresa"}</span>
                        <span>•</span>
                        <span>📅 {new Date(project.createdAt).toLocaleDateString()}</span>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="bg-workana-gray-100 text-workana-gray-600 px-3 py-1 rounded-full text-xs font-bold">
                          📩 {project._count.bids} propuestas
                        </span>
                        <Link
                          href={`/projects/${project.id}`}
                          className="text-workana-green font-bold hover:underline"
                        >
                          Ver detalles →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 shadow-sm text-center">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="font-bold text-workana-gray-900 text-lg mb-2">
                  No se encontraron proyectos
                </h3>
                <p className="text-workana-gray-600 text-sm max-w-md mx-auto">
                  Prueba cambiando los términos de búsqueda o eliminando los filtros seleccionados para encontrar más resultados.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
