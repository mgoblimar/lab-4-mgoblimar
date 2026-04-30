import { prisma } from '@/prisma/client'
import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return new Response('Unauthorized', { status: 401 })

    const numericId = parseInt(id);
    const userId = parseInt(session.user.id as string);

    // 1. Fetch the product AND its category to get names for pathing
    const product = await prisma.product.findUnique({
      where: { id: numericId, userId },
      include: { category: true }
    });

    if (product) {
      const sanitizedCategory = product.category.name.replace(/[^a-z0-9]/gi, '-').toLowerCase();
      const sanitizedProduct = product.name.replace(/[^a-z0-9]/gi, '-').toLowerCase();
      const folderPath = `products/${sanitizedCategory}/${sanitizedProduct}`;

      // 2. List all files in the product folder
      const { data: files, error: listError } = await supabase.storage
        .from('product-lab-4-images')
        .list(folderPath);

      if (!listError && files && files.length > 0) {
        // 3. Delete all files in the folder
        const filesToDelete = files.map(file => `${folderPath}/${file.name}`);
        await supabase.storage.from('product-lab-4-images').remove(filesToDelete);
      }
    }

    // 4. Delete from Database
    await prisma.product.delete({
      where: {
        id: numericId,
        userId,
      },
    })

    return new Response(null, { status: 204 })
  } catch (error) {
    console.error("Delete error:", error);
    return new Response('Failed to delete product', { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return new Response('Unauthorized', { status: 401 })

    const body = await req.json();
    const { name, description, price, stock, image, images } = body;

    const updatedProduct = await prisma.product.update({
      where: {
        id: parseInt(id),
        userId: parseInt(session.user.id as string),
      },
      data: {
        name,
        description,
        price: (price === null || price === undefined) ? undefined : parseFloat(price),
        stock: (stock === null || stock === undefined) ? undefined : (typeof stock === 'string' ? parseInt(stock) : stock),
        image: image || (images && images.length > 0 ? images[0] : undefined),
        images: images || undefined,
      },
    })

    return Response.json(updatedProduct)
  } catch (error) {
    console.error(error);
    return new Response('Failed to update product', { status: 500 })
  }
}
