import { prisma } from "@/prisma/client";
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions);
    if (!session?.user?.id)
      return new Response("Unauthorized", { status: 401 });

    const numericId = parseInt(id);
    const userId = parseInt(session.user.id as string);

    // 1. Fetch category to get the name for the storage path
    const category = await prisma.category.findUnique({
      where: { id: numericId, userId }
    });

    if (category) {
      const sanitizedCategory = category.name.replace(/[^a-z0-9]/gi, '-').toLowerCase();
      const folderPath = `products/${sanitizedCategory}`;

      // 2. List all files in the category folder
      const { data: files, error: listError } = await supabase.storage
        .from('product-lab-4-images')
        .list(folderPath, { recursive: true });

      if (!listError && files && files.length > 0) {
        // 3. Delete all files in the folder
        const filesToDelete = files.map(file => `${folderPath}/${file.name}`);
        await supabase.storage.from('product-lab-4-images').remove(filesToDelete);
      }
    }

    // 4. Delete from database
    await prisma.category.delete({
      where: {
        id: numericId,
        userId,
      },
    });
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Category delete error:", error);
    return new Response("Failed to delete", { status: 500 });
  }
}