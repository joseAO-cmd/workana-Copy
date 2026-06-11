"use client";

import { useState, useEffect, useCallback, use } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Link from "next/link";

interface FreelancerInfo {
  id: string;
  name: string;
  email: string;
  profile?: {
    title?: string;
  };
}

interface Bid {
  id: string;
  freelancerId: string;
  proposalText: string;
  amount: number;
  deliveryDays: number;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
  createdAt: string;
  freelancer: FreelancerInfo;
}

interface Project {
  id: string;
  title: string;
  description: string;
  budget: number;
  category: string;
  status: "OPEN" | "IN_PROGRESS" | "DELIVERED" | "COMPLETED" | "CANCELLED";
  clientId: string;
  client: {
    name: string;
  };
  freelancerId?: string;
  freelancer?: {
    name: string;
    email: string;
  };
  createdAt: string;
}

export default function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = use(params);
  const { data: session, status } = useSession();
  const router = useRouter();

  const [project, setProject] = useState<Project | null>(null);
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Freelancer bid form states
  const [proposalText, setProposalText] = useState("");
  const [amount, setAmount] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("");
  const [submittingBid, setSubmittingBid] = useState(false);
  const [bidSuccess, setBidSuccess] = useState("");
  const [bidError, setBidError] = useState("");

  // Client hiring states
  const [processingHiring, setProcessingHiring] = useState<string | null>(null);
  const [hireSuccess, setHireSuccess] = useState("");
  const [hireError, setHireError] = useState("");

  // Session redirect
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // 1. Fetch project details
      const projectRes = await fetch(`/api/projects/${projectId}`);
      if (!projectRes.ok) {
        throw new Error("No se pudo cargar la información del proyecto");
      }
      const projectData = await projectRes.json();
      setProject(projectData.project);

      // 2. Fetch bids for the project
      const bidsRes = await fetch(`/api/projects/${projectId}/bids`);
      if (bidsRes.ok) {
        const bidsData = await bidsRes.json();
        setBids(bidsData.bids || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al obtener datos");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (session) {
      loadData();
    }
  }, [session, loadData]);

  // Freelancer proposal submit handler
  const handlePostBid = async (e: React.FormEvent) => {
    e.preventDefault();
    setBidError("");
    setBidSuccess("");

    if (!proposalText.trim() || !amount || !deliveryDays) {
      setBidError("Todos los campos de la propuesta son requeridos.");
      return;
    }

    const amountValue = parseFloat(amount);
    const daysValue = parseInt(deliveryDays);

    if (isNaN(amountValue) || amountValue <= 0) {
      setBidError("El presupuesto de tu propuesta debe ser positivo.");
      return;
    }

    if (isNaN(daysValue) || daysValue <= 0) {
      setBidError("Los días estimados de entrega deben ser un número entero positivo.");
      return;
    }

    setSubmittingBid(true);

    try {
      const res = await fetch(`/api/projects/${projectId}/bids`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proposalText: proposalText.trim(),
          amount: amountValue,
          deliveryDays: daysValue,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al enviar la propuesta");
      }

      setBidSuccess("¡Tu propuesta ha sido enviada exitosamente!");
      setProposalText("");
      setAmount("");
      setDeliveryDays("");
      
      // Reload details to display the active bid
      await loadData();
    } catch (err) {
      setBidError(err instanceof Error ? err.message : "Error inesperado al enviar propuesta");
    } finally {
      setSubmittingBid(false);
    }
  };

  // Client accept bid handler
  const handleAcceptBid = async (bidId: string) => {
    if (!confirm("¿Está seguro de que desea aceptar esta propuesta y contratar a este profesional?")) {
      return;
    }

    setHireError("");
    setHireSuccess("");
    setProcessingHiring(bidId);

    try {
      const res = await fetch(`/api/bids/${bidId}/accept`, {
        method: "POST",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al procesar la contratación");
      }

      setHireSuccess("¡Contratación completada con éxito! El proyecto ahora está en progreso.");
      
      // Reload project details and bids list
      await loadData();
    } catch (err) {
      setHireError(err instanceof Error ? err.message : "Error inesperado al contratar");
    } finally {
      setProcessingHiring(null);
    }
  };

  // Handler to update project status (Freelancer delivers, Client completes/cancels)
  const handleUpdateStatus = async (newStatus: string) => {
    let confirmMsg = "";
    if (newStatus === "DELIVERED") {
      confirmMsg = "¿Está seguro de que desea marcar el trabajo como entregado? Esto notificará al cliente.";
    } else if (newStatus === "COMPLETED") {
      confirmMsg = "¿Está seguro de que desea dar por finalizado este proyecto? El estado cambiará a Finalizado.";
    } else if (newStatus === "CANCELLED") {
      confirmMsg = "¿Está seguro de que desea cancelar este proyecto?";
    }

    if (confirmMsg && !confirm(confirmMsg)) {
      return;
    }

    setHireError("");
    setHireSuccess("");

    try {
      const res = await fetch(`/api/projects/${projectId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al actualizar el estado");
      }

      setHireSuccess(data.message || "Proyecto actualizado exitosamente");
      await loadData();
    } catch (err) {
      setHireError(err instanceof Error ? err.message : "Error al actualizar estado");
    }
  };

  if (status === "loading" || loading) {
    return (
      <main className="min-h-screen bg-workana-gray-100 flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-4 border-workana-green border-t-transparent rounded-full" />
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="min-h-screen bg-workana-gray-100">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-sm">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-workana-gray-900 mb-4">Ups, algo salió mal</h2>
            <p className="text-workana-gray-600 mb-6">{error || "No pudimos encontrar el proyecto solicitado."}</p>
            <Link href="/dashboard" className="btn-workana inline-block">
              Volver al Dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const isProjectOwner = project.clientId === session?.user?.id;
  const userRole = (session?.user as { role?: string })?.role || "FREELANCER";
  const isFreelancer = userRole === "FREELANCER";

  // Check if freelancer already has a bid on this project
  const myActiveBid = !isProjectOwner
    ? bids.find((b) => b.freelancerId === session?.user?.id)
    : null;

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "OPEN": return "Abierto";
      case "IN_PROGRESS": return "Contratado";
      case "DELIVERED": return "Entregado";
      case "COMPLETED": return "Finalizado";
      case "CANCELLED": return "Cancelado";
      default: return status;
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "OPEN": return "bg-green-50 text-green-700 border-green-200";
      case "IN_PROGRESS": return "bg-blue-50 text-blue-700 border-blue-200";
      case "DELIVERED": return "bg-amber-50 text-amber-700 border-amber-200";
      case "COMPLETED": return "bg-purple-50 text-purple-700 border-purple-200";
      case "CANCELLED": return "bg-red-50 text-red-700 border-red-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <main className="min-h-screen bg-workana-gray-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Left/Main Column - Project Details (2/3 width) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Project description card */}
            <div className="bg-white rounded-3xl p-8 shadow-sm">
              <div className="flex flex-wrap justify-between items-start gap-4 mb-6 pb-6 border-b border-workana-gray-100">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-workana-green bg-workana-green/10 px-2.5 py-1 rounded-md">
                    {project.category}
                  </span>
                  <h1 className="text-2xl md:text-3xl font-extrabold text-workana-gray-900 mt-3 mb-2">
                    {project.title}
                  </h1>
                  <p className="text-xs text-workana-gray-500 font-semibold">
                    Publicado por 🏢 <span className="text-workana-gray-700">{project.client.name}</span> el {new Date(project.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-bold capitalize mb-2 border ${getStatusBadgeClass(project.status)}`}>
                    {getStatusLabel(project.status)}
                  </span>
                  <div className="text-2xl font-black text-workana-green">${project.budget} USD</div>
                  <span className="text-[10px] text-workana-gray-500 font-semibold">Presupuesto del Cliente</span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-workana-gray-900 mb-3">Descripción del Proyecto</h3>
                <p className="text-workana-gray-600 leading-relaxed whitespace-pre-line text-sm">
                  {project.description}
                </p>
              </div>
            </div>

            {/* Global success / error notifications */}
            {(hireSuccess || hireError) && (
              <div className="bg-white rounded-3xl p-6 shadow-sm">
                {hireError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                    {hireError}
                  </div>
                )}
                {hireSuccess && (
                  <div className="bg-workana-green-light border border-workana-green/20 text-workana-green-dark px-4 py-3 rounded-xl text-sm font-semibold">
                    {hireSuccess}
                  </div>
                )}
              </div>
            )}

            {/* STATUS TRANSITIONS ACTION WIDGETS */}
            {/* Freelancer Delivery flow */}
            {isFreelancer && project.status === "IN_PROGRESS" && project.freelancerId === session?.user?.id && (
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-amber-300 bg-amber-50/10 animate-fade-in">
                <h3 className="text-lg font-bold text-workana-gray-900 mb-2">Entregar Trabajo 💼</h3>
                <p className="text-sm text-workana-gray-600 mb-4">
                  Has completado la entrega de los requerimientos pactados? Márcalo como entregado para que el cliente lo apruebe.
                </p>
                <button
                  onClick={() => handleUpdateStatus("DELIVERED")}
                  className="btn-workana"
                >
                  Marcar como Entregado
                </button>
              </div>
            )}

            {/* Client Completion / Approval flow */}
            {isProjectOwner && (project.status === "IN_PROGRESS" || project.status === "DELIVERED") && (
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-workana-green/30 bg-workana-green-light/5 animate-fade-in">
                <h3 className="text-lg font-bold text-workana-gray-900 mb-2">Finalizar Proyecto 🏆</h3>
                <p className="text-sm text-workana-gray-600 mb-4">
                  {project.status === "DELIVERED" 
                    ? "¡El freelancer ha entregado el proyecto! Revisa su trabajo y presiona el botón para finalizar el contrato si todo es correcto."
                    : "El proyecto está contratado y actualmente en progreso por el profesional."}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => handleUpdateStatus("COMPLETED")}
                    className="btn-workana !py-2.5 !px-5 text-sm"
                  >
                    Aprobar y Finalizar Proyecto
                  </button>
                  <button
                    onClick={() => handleUpdateStatus("CANCELLED")}
                    className="btn-workana-outline !text-red-600 !border-red-600 hover:!bg-red-50 !py-2.5 !px-5 text-sm"
                  >
                    Cancelar Proyecto
                  </button>
                </div>
              </div>
            )}

            {/* FLOW FOR FREELANCER (Bidding Form or Active Bid) */}
            {isFreelancer && (
              <>
                {myActiveBid ? (
                  // Freelancer has already bid
                  <div className="bg-white rounded-3xl p-8 shadow-sm border border-workana-green/30">
                    <h3 className="text-lg font-bold text-workana-gray-900 mb-4 border-b border-workana-gray-100 pb-2">
                      Tu Propuesta Enviada
                    </h3>
                    <div className="bg-workana-gray-100/50 rounded-2xl p-5 space-y-4">
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <div>
                          <div className="text-sm font-semibold text-workana-gray-500">Monto de tu propuesta</div>
                          <div className="text-xl font-extrabold text-workana-green">${myActiveBid.amount} USD</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold text-workana-gray-500">Tiempo de entrega</div>
                          <div className="text-sm font-bold text-workana-gray-700">{myActiveBid.deliveryDays} días</div>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-workana-gray-500">Estado</div>
                          <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-bold capitalize ${
                            myActiveBid.status === "ACCEPTED" 
                              ? "bg-green-100 text-green-700" 
                              : myActiveBid.status === "REJECTED" 
                              ? "bg-red-100 text-red-700" 
                              : "bg-yellow-100 text-yellow-700"
                          }`}>
                            {myActiveBid.status === "PENDING" ? "Pendiente" : myActiveBid.status === "ACCEPTED" ? "Aceptado" : "Rechazado"}
                          </span>
                        </div>
                      </div>
                      <div className="border-t border-workana-gray-200/50 pt-3">
                        <div className="text-xs font-semibold text-workana-gray-500 mb-1">Tu mensaje de propuesta:</div>
                        <p className="text-sm text-workana-gray-700 whitespace-pre-line leading-relaxed">
                          {myActiveBid.proposalText}
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Freelancer has not bid and project is OPEN
                  project.status === "OPEN" ? (
                    <div className="bg-white rounded-3xl p-8 shadow-sm">
                      <h3 className="text-lg font-bold text-workana-gray-900 mb-4 border-b border-workana-gray-100 pb-2">
                        Enviar una Propuesta Comercial ✉️
                      </h3>

                      {bidError && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
                          {bidError}
                        </div>
                      )}

                      {bidSuccess && (
                        <div className="bg-workana-green-light border border-workana-green/20 text-workana-green-dark px-4 py-3 rounded-xl mb-6 text-sm font-semibold">
                          {bidSuccess}
                        </div>
                      )}

                      <form onSubmit={handlePostBid} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label htmlFor="bid-amount" className="block text-xs font-semibold text-workana-gray-700 mb-1">
                              Monto de tu Propuesta (USD) *
                            </label>
                            <div className="relative">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-workana-gray-500 font-bold">$</span>
                              <input
                                id="bid-amount"
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="input-workana !py-2.5 !pl-7 !pr-2 text-sm"
                                placeholder="100"
                                min="1"
                                step="0.01"
                                required
                              />
                            </div>
                          </div>
                          <div>
                            <label htmlFor="bid-days" className="block text-xs font-semibold text-workana-gray-700 mb-1">
                              Tiempo estimado de entrega (Días) *
                            </label>
                            <input
                              id="bid-days"
                              type="number"
                              value={deliveryDays}
                              onChange={(e) => setDeliveryDays(e.target.value)}
                              className="input-workana !py-2.5 text-sm"
                              placeholder="7"
                              min="1"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="bid-text" className="block text-xs font-semibold text-workana-gray-700 mb-1">
                            Detalla tu propuesta e introduce por qué eres el candidato ideal *
                          </label>
                          <textarea
                            id="bid-text"
                            value={proposalText}
                            onChange={(e) => setProposalText(e.target.value)}
                            rows={5}
                            className="input-workana min-h-[100px] resize-y text-sm"
                            placeholder="Explica qué harás, qué tecnologías usarás y tu experiencia relevante..."
                            required
                          />
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="btn-workana !py-2.5 !px-6 text-sm disabled:opacity-50"
                            disabled={submittingBid}
                          >
                            {submittingBid ? "Enviando..." : "Enviar Propuesta"}
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-3xl p-6 shadow-sm text-center">
                      🔒 Este proyecto ya no acepta nuevas propuestas porque se encuentra {project.status === "IN_PROGRESS" ? "Contratado" : "Finalizado"}.
                    </div>
                  )
                )}
              </>
            )}

            {/* FLOW FOR CLIENT OWNER (View Bids and Accept Hiring) */}
            {isProjectOwner && (
              <div className="bg-white rounded-3xl p-8 shadow-sm">
                <div className="border-b border-workana-gray-100 pb-4 mb-6">
                  <h3 className="text-xl font-bold text-workana-gray-900">
                    Propuestas Recibidas ({bids.length})
                  </h3>
                  <p className="text-xs text-workana-gray-500">
                    Revisa las ofertas de los freelancers y elige al mejor candidato para tu proyecto.
                  </p>
                </div>

                {hireError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
                    {hireError}
                  </div>
                )}

                {hireSuccess && (
                  <div className="bg-workana-green-light border border-workana-green/20 text-workana-green-dark px-4 py-3 rounded-xl mb-6 text-sm font-semibold">
                    {hireSuccess}
                  </div>
                )}

                {bids.length > 0 ? (
                  <div className="space-y-6">
                    {bids.map((bid) => {
                      const isAccepted = bid.status === "ACCEPTED";
                      const isRejected = bid.status === "REJECTED";
                      
                      return (
                        <div
                          key={bid.id}
                          className={`border rounded-2xl p-5 transition-all ${
                            isAccepted 
                              ? "border-green-500 bg-green-50/20" 
                              : isRejected 
                              ? "border-workana-gray-200 opacity-60 bg-gray-50/50"
                              : "border-workana-gray-200 hover:border-workana-green"
                          }`}
                        >
                          <div className="flex flex-wrap justify-between items-start gap-3 mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-tr from-workana-green to-workana-blue text-white font-extrabold text-sm rounded-full flex items-center justify-center">
                                {bid.freelancer.name.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <Link
                                  href={`/profile/${bid.freelancer.id}`}
                                  className="font-bold text-workana-gray-900 text-sm hover:text-workana-green hover:underline"
                                >
                                  {bid.freelancer.name}
                                </Link>
                                <p className="text-xs text-workana-gray-500">
                                  {bid.freelancer.profile?.title || "Freelancer independiente"}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <span className="text-sm font-extrabold text-workana-green block">${bid.amount} USD</span>
                              <span className="text-[10px] text-workana-gray-500 font-semibold">En {bid.deliveryDays} días</span>
                            </div>
                          </div>

                          <p className="text-xs text-workana-gray-600 bg-white p-3 rounded-xl border border-workana-gray-100 whitespace-pre-line mb-4">
                            {bid.proposalText}
                          </p>

                          <div className="flex justify-end items-center gap-3">
                            {isAccepted && (
                              <span className="bg-green-100 text-green-700 border border-green-200 px-3 py-1 rounded-full text-xs font-bold">
                                ✓ Contratado
                              </span>
                            )}
                            {isRejected && (
                              <span className="bg-gray-100 text-gray-500 px-3 py-1 rounded-full text-xs font-bold">
                                Rechazado
                              </span>
                            )}
                            {bid.status === "PENDING" && project.status === "OPEN" && (
                              <button
                                onClick={() => handleAcceptBid(bid.id)}
                                className="btn-workana !py-1.5 !px-4 text-xs"
                                disabled={processingHiring !== null}
                              >
                                {processingHiring === bid.id ? "Contratando..." : "Contratar"}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-workana-gray-500">
                    <p className="text-2xl mb-2">📩</p>
                    <p className="text-sm">Aún no se han recibido ofertas para este proyecto.</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column - Client Info / Action widgets (1/3 width) */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Project Quick Overview Info */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-workana-gray-900 mb-4 border-b border-workana-gray-100 pb-2">
                Resumen del Proyecto
              </h3>
              
              <ul className="space-y-4 text-sm font-semibold">
                <li className="flex justify-between items-center text-workana-gray-600">
                  <span>Presupuesto</span>
                  <span className="text-workana-green font-bold">${project.budget} USD</span>
                </li>
                <li className="flex justify-between items-center text-workana-gray-600">
                  <span>Categoría</span>
                  <span className="text-workana-gray-800 font-bold">{project.category}</span>
                </li>
                <li className="flex justify-between items-center text-workana-gray-600">
                  <span>Estado del Proyecto</span>
                  <span className={`px-2 py-0.5 rounded text-xs text-white capitalize ${
                    project.status === "OPEN" 
                      ? "bg-green-500" 
                      : project.status === "IN_PROGRESS" 
                      ? "bg-blue-500" 
                      : project.status === "DELIVERED"
                      ? "bg-amber-500"
                      : project.status === "COMPLETED"
                      ? "bg-purple-600"
                      : "bg-red-500"
                  }`}>
                    {getStatusLabel(project.status)}
                  </span>
                </li>
                
                {project.status !== "OPEN" && project.freelancer && (
                  <li className="border-t border-workana-gray-100 pt-3 text-xs text-workana-gray-600 space-y-1">
                    <span className="font-bold text-workana-gray-900 block mb-1">Freelancer Contratado:</span>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-gradient-to-tr from-workana-green to-workana-blue text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {project.freelancer.name.substring(0, 2).toUpperCase()}
                      </div>
                      <span className="font-semibold text-workana-gray-700">{project.freelancer.name}</span>
                    </div>
                  </li>
                )}
              </ul>
            </div>

            {/* Back action link */}
            <div className="bg-white rounded-3xl p-6 shadow-sm text-center">
              <Link href="/dashboard" className="text-sm font-semibold text-workana-green hover:underline">
                ← Volver al Dashboard
              </Link>
            </div>
            
          </div>
          
        </div>
      </div>
    </main>
  );
}
