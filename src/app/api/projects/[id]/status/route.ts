import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const { id: projectId } = await params;
    const body = await request.json();
    const { status: newStatus } = body;

    const validStatuses = ["OPEN", "IN_PROGRESS", "DELIVERED", "COMPLETED", "CANCELLED"];
    if (!newStatus || !validStatuses.includes(newStatus)) {
      return NextResponse.json(
        { error: "Estado no válido proporcionado" },
        { status: 400 }
      );
    }

    // Fetch project
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Proyecto no encontrado" },
        { status: 404 }
      );
    }

    // Perform state transition authorization checks
    if (newStatus === "DELIVERED") {
      // Freelancer delivering the project
      if (project.freelancerId !== session.user.id) {
        return NextResponse.json(
          { error: "Permiso denegado: Solo el freelancer contratado puede entregar el trabajo" },
          { status: 403 }
        );
      }
      if (project.status !== "IN_PROGRESS") {
        return NextResponse.json(
          { error: "Solo se pueden entregar proyectos que estén en progreso (contratados)" },
          { status: 400 }
        );
      }
    } else if (newStatus === "COMPLETED") {
      // Client completing the project
      if (project.clientId !== session.user.id) {
        return NextResponse.json(
          { error: "Permiso denegado: Solo el cliente dueño del proyecto puede completarlo" },
          { status: 403 }
        );
      }
      if (project.status !== "IN_PROGRESS" && project.status !== "DELIVERED") {
        return NextResponse.json(
          { error: "Solo se pueden completar proyectos en progreso o entregados" },
          { status: 400 }
        );
      }
    } else if (newStatus === "CANCELLED") {
      // Client cancelling the project
      if (project.clientId !== session.user.id) {
        return NextResponse.json(
          { error: "Permiso denegado: Solo el cliente dueño del proyecto puede cancelarlo" },
          { status: 403 }
        );
      }
    } else {
      // Changing to OPEN or other transitions
      if (project.clientId !== session.user.id) {
        return NextResponse.json(
          { error: "Permiso denegado: Acción reservada al cliente" },
          { status: 403 }
        );
      }
    }

    // Update status in the database
    const updatedProject = await prisma.project.update({
      where: { id: projectId },
      data: { status: newStatus as any },
      include: {
        client: {
          select: { name: true },
        },
        freelancer: {
          select: { name: true, email: true },
        },
      },
    });

    return NextResponse.json({
      message: `El proyecto ha sido cambiado a ${newStatus} con éxito.`,
      project: updatedProject,
    });
  } catch (error) {
    console.error("Error al cambiar estado del proyecto:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
