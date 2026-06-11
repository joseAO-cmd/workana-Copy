import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/projects - List and filter open projects
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const minBudgetStr = searchParams.get("minBudget") || "";
    const maxBudgetStr = searchParams.get("maxBudget") || "";

    const whereClause: any = {
      status: "OPEN",
    };

    // Text search in title or description
    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    // Category filter
    if (category) {
      whereClause.category = category;
    }

    // Budget filters
    if (minBudgetStr || maxBudgetStr) {
      whereClause.budget = {};
      if (minBudgetStr) {
        const minBudget = parseFloat(minBudgetStr);
        if (!isNaN(minBudget)) {
          whereClause.budget.gte = minBudget;
        }
      }
      if (maxBudgetStr) {
        const maxBudget = parseFloat(maxBudgetStr);
        if (!isNaN(maxBudget)) {
          whereClause.budget.lte = maxBudget;
        }
      }
    }

    const projects = await prisma.project.findMany({
      where: whereClause,
      include: {
        client: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: { bids: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error("Error al obtener los proyectos:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create a new project (Client only)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    if (session.user.role !== "CLIENT") {
      return NextResponse.json(
        { error: "Permiso denegado: Solo los clientes pueden publicar proyectos" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { title, description, budget, category } = body;

    // Validation
    if (!title || !description || budget === undefined || !category) {
      return NextResponse.json(
        { error: "Todos los campos son obligatorios (título, descripción, presupuesto y categoría)" },
        { status: 400 }
      );
    }

    const budgetValue = parseFloat(budget);
    if (isNaN(budgetValue) || budgetValue <= 0) {
      return NextResponse.json(
        { error: "El presupuesto debe ser un número positivo mayor a 0" },
        { status: 400 }
      );
    }

    // Create the project in the database
    const newProject = await prisma.project.create({
      data: {
        title,
        description,
        budget: budgetValue,
        category,
        clientId: session.user.id,
        status: "OPEN",
      },
    });

    return NextResponse.json({
      message: "Proyecto publicado exitosamente",
      project: newProject,
    });
  } catch (error) {
    console.error("Error al crear el proyecto:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
