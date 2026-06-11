"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

const CATEGORIES = [
  "Desarrollo Web & IT",
  "Diseño & Multimedia",
  "Redacción & Traducción",
  "Marketing & Ventas",
  "Soporte Administrativo",
  "Legal & Finanzas",
];

export default function CreateProjectPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [budget, setBudget] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Role validation and redirection
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user?.role !== "CLIENT") {
      router.push("/dashboard");
    }
  }, [status, session, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() || !description.trim() || !category || !budget) {
      setError("Por favor, rellene todos los campos requeridos.");
      return;
    }

    const budgetValue = parseFloat(budget);
    if (isNaN(budgetValue) || budgetValue <= 0) {
      setError("El presupuesto debe ser un número positivo mayor que 0.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          budget: budgetValue,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al publicar el proyecto");
      }

      setSuccess("¡Proyecto publicado exitosamente! Redirigiendo al dashboard...");
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error inesperado");
      setSubmitting(false);
    }
  };

  if (status === "loading" || (status === "authenticated" && session?.user?.role !== "CLIENT")) {
    return (
      <main className="min-h-screen bg-workana-gray-100 flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-workana-green border-t-transparent rounded-full" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-workana-gray-100">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm animate-fade-in-up">
          <div className="border-b border-workana-gray-100 pb-6 mb-8">
            <h1 className="text-3xl font-extrabold text-workana-gray-900 mb-2">
              Publicar un Nuevo Proyecto 📋
            </h1>
            <p className="text-workana-gray-600">
              Describe lo que necesitas y los freelancers de Workana te enviarán sus mejores propuestas.
            </p>
          </div>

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
            <div>
              <label htmlFor="proj-title" className="block text-sm font-semibold text-workana-gray-700 mb-2">
                Título del proyecto *
              </label>
              <input
                id="proj-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-workana"
                placeholder="Ej. Crear una Landing Page en React y Tailwind CSS"
                required
              />
              <span className="text-xs text-workana-gray-500 mt-1 block">
                Sé claro y conciso sobre el trabajo principal a realizar.
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="proj-category" className="block text-sm font-semibold text-workana-gray-700 mb-2">
                  Categoría *
                </label>
                <select
                  id="proj-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="input-workana"
                  required
                >
                  <option value="">Seleccione una categoría</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="proj-budget" className="block text-sm font-semibold text-workana-gray-700 mb-2">
                  Presupuesto estimado (USD) *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-workana-gray-500 font-bold">$</span>
                  <input
                    id="proj-budget"
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="input-workana !pl-8"
                    placeholder="150"
                    min="1"
                    step="0.01"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="proj-description" className="block text-sm font-semibold text-workana-gray-700 mb-2">
                Descripción detallada del proyecto *
              </label>
              <textarea
                id="proj-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={8}
                className="input-workana min-h-[160px] resize-y"
                placeholder="Describe en detalle los requerimientos, el alcance del trabajo, entregables esperados, tecnologías requeridas y cualquier otra información relevante..."
                required
              />
            </div>

            <div className="border-t border-workana-gray-100 pt-6 flex justify-end gap-4">
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className="btn-workana-outline !py-3 !px-6 text-sm"
                disabled={submitting}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-workana !py-3 !px-8 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={submitting}
              >
                {submitting ? "Publicando..." : "Publicar Proyecto"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
