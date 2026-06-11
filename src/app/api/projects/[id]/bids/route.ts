import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/projects/[id]/bids - Fetch bids for a project based on user role
export async function GET(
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

    // Fetch the project to verify it exists and check ownership
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Proyecto no encontrado" },
        { status: 404 }
      );
    }

    const isProjectOwner = project.clientId === session.user.id;

    // Authorization:
    // If the user is the project owner (CLIENT), they can view all bids.
    // If the user is a freelancer, they can only view their own bid.
    let bids;
    if (isProjectOwner) {
      bids = await prisma.bid.findMany({
        where: { projectId },
        include: {
          freelancer: {
            select: {
              id: true,
              name: true,
              email: true,
              profile: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });
    } else {
      bids = await prisma.bid.findMany({
        where: {
          projectId,
          freelancerId: session.user.id,
        },
        include: {
          freelancer: {
            select: {
              id: true,
              name: true,
              email: true,
              profile: true,
            },
          },
        },
      });
    }

    return NextResponse.json({ bids });
  } catch (error) {
    console.error("Error al obtener las propuestas:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

// POST /api/projects/[id]/bids - Place a new bid on a project (Freelancer only)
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

    if (session.user.role !== "FREELANCER") {
      return NextResponse.json(
        { error: "Permiso denegado: Solo los freelancers pueden enviar propuestas" },
        { status: 403 }
      );
    }

    const { id: projectId } = await params;

    // Check if the project exists and is open
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Proyecto no encontrado" },
        { status: 404 }
      );
    }

    if (project.status !== "OPEN") {
      return NextResponse.json(
        { error: "Este proyecto ya no acepta propuestas (no está abierto)" },
        { status: 400 }
      );
    }

    // Check if the freelancer has already bid on this project
    const existingBid = await prisma.bid.findFirst({
      where: {
        projectId,
        freelancerId: session.user.id,
      },
    });

    if (existingBid) {
      return NextResponse.json(
        { error: "Ya has enviado una propuesta para este proyecto" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { proposalText, amount, deliveryDays } = body;

    // Validation
    if (!proposalText || amount === undefined || deliveryDays === undefined) {
      return NextResponse.json(
        { error: "Todos los campos son obligatorios (texto de propuesta, monto y días de entrega)" },
        { status: 400 }
      );
    }

    const amountValue = parseFloat(amount);
    const daysValue = parseInt(deliveryDays);

    if (isNaN(amountValue) || amountValue <= 0) {
      return NextResponse.json(
        { error: "El monto debe ser un número positivo mayor a 0" },
        { status: 400 }
      );
    }

    if (isNaN(daysValue) || daysValue <= 0) {
      return NextResponse.json(
        { error: "Los días de entrega deben ser un número entero positivo mayor a 0" },
        { status: 400 }
      );
    }

    // Create the bid
    const newBid = await prisma.bid.create({
      data: {
        projectId,
        freelancerId: session.user.id,
        proposalText: proposalText.trim(),
        amount: amountValue,
        deliveryDays: daysValue,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      message: "Propuesta enviada exitosamente",
      bid: newBid,
    });
  } catch (error) {
    console.error("Error al crear la propuesta:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
