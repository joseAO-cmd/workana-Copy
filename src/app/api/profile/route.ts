import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const email = session.user.email;
    if (!email) {
      return NextResponse.json(
        { error: "Email no encontrado en la sesión" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      profile: user.profile || {
        title: "",
        bio: "",
        skills: [],
        hourlyRate: null,
      },
    });
  } catch (error) {
    console.error("Error al obtener el perfil:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const email = session.user.email;
    if (!email) {
      return NextResponse.json(
        { error: "Email no encontrado en la sesión" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, title, bio, skills, hourlyRate } = body;

    // Obtener el usuario
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    // Actualizar nombre del usuario
    if (name) {
      await prisma.user.update({
        where: { id: user.id },
        data: { name },
      });
    }

    // Actualizar o crear perfil
    const updatedProfile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        title: title || null,
        bio: bio || null,
        skills: Array.isArray(skills) ? skills : [],
        hourlyRate: hourlyRate ? parseFloat(hourlyRate) : null,
      },
      create: {
        userId: user.id,
        title: title || null,
        bio: bio || null,
        skills: Array.isArray(skills) ? skills : [],
        hourlyRate: hourlyRate ? parseFloat(hourlyRate) : null,
      },
    });

    return NextResponse.json({
      message: "Perfil actualizado exitosamente",
      profile: updatedProfile,
    });
  } catch (error) {
    console.error("Error al actualizar el perfil:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
