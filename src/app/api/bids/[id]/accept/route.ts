import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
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

    const { id: bidId } = await params;

    // Fetch the bid with its associated project
    const bid = await prisma.bid.findUnique({
      where: { id: bidId },
      include: {
        project: true,
      },
    });

    if (!bid) {
      return NextResponse.json(
        { error: "Propuesta no encontrada" },
        { status: 404 }
      );
    }

    // Authorization check: Make sure the logged-in user is the client who published the project
    if (bid.project.clientId !== session.user.id) {
      return NextResponse.json(
        { error: "Permiso denegado: Solo el cliente dueño del proyecto puede contratar" },
        { status: 403 }
      );
    }

    // Check project status
    if (bid.project.status !== "OPEN") {
      return NextResponse.json(
        { error: "El proyecto ya no está abierto para contratación" },
        { status: 400 }
      );
    }

    // Check bid status
    if (bid.status !== "PENDING") {
      return NextResponse.json(
        { error: "Esta propuesta ya fue procesada" },
        { status: 400 }
      );
    }

    // Execute the transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Accept this bid
      const acceptedBid = await tx.bid.update({
        where: { id: bidId },
        data: { status: "ACCEPTED" },
      });

      // 2. Reject all other pending bids for this project
      await tx.bid.updateMany({
        where: {
          projectId: bid.projectId,
          id: { not: bidId },
          status: "PENDING",
        },
        data: { status: "REJECTED" },
      });

      // 3. Update the project to IN_PROGRESS and assign the freelancer
      const updatedProject = await tx.project.update({
        where: { id: bid.projectId },
        data: {
          status: "IN_PROGRESS",
          freelancerId: bid.freelancerId,
        },
      });

      return { acceptedBid, updatedProject };
    });

    return NextResponse.json({
      message: "Propuesta aceptada y contratación realizada con éxito",
      project: result.updatedProject,
      bid: result.acceptedBid,
    });
  } catch (error) {
    console.error("Error al aceptar la propuesta:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
