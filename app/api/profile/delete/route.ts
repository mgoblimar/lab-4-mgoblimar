import { prisma } from "@/prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import bcrypt from "bcrypt";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return new Response("Unauthorized", { status: 401 });
    }

    const userId = parseInt(session.user.id as string);

    // 1. Verify Password (if user has one set)
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) return new Response("User not found", { status: 404 });

    // Only verify password if the account HAS a password (Credentials users)
    if (user.password) {
      const { password } = await req.json();
      if (!password) {
        return new Response("Password is required for this account type", { status: 400 });
      }
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return new Response("Invalid password", { status: 403 });
      }
    }
    // If no password exists, it's an OAuth user (Google), we skip password verification

    // 2. Cleanup Product Storage
    // Fetch all products for this user to get their actual storage URLs
    const userProducts = await prisma.product.findMany({
      where: { userId }
    });

    const productPathsToDelete: string[] = [];
    userProducts.forEach(p => {
      // Collect primary image path
      if (p.image) {
        const parts = p.image.split('product-lab-4-images/');
        if (parts.length > 1) productPathsToDelete.push(parts[1].split('?')[0]);
      }
      // Collect gallery image paths
      if (p.images && p.images.length > 0) {
        p.images.forEach(img => {
          const parts = img.split('product-lab-4-images/');
          if (parts.length > 1) productPathsToDelete.push(parts[1].split('?')[0]);
        });
      }
    });

    // Fetch all categories to get category images
    const userCategories = await prisma.category.findMany({
      where: { userId }
    });

    userCategories.forEach(c => {
      if (c.image) {
        const parts = c.image.split('product-lab-4-images/');
        if (parts.length > 1) productPathsToDelete.push(parts[1].split('?')[0]);
      }
    });

    if (productPathsToDelete.length > 0) {
      // Remove unique paths only
      const uniquePaths = [...new Set(productPathsToDelete)];
      await supabase.storage.from('product-lab-4-images').remove(uniquePaths);
    }

    // 3. Cleanup Profile Storage
    const { data: profileFiles } = await supabase.storage
      .from('profile-lab-4-images')
      .list(userId);

    if (profileFiles && profileFiles.length > 0) {
      const profileFilesToDelete = profileFiles.map(file => `${userId}/${file.name}`);
      await supabase.storage.from('profile-lab-4-images').remove(profileFilesToDelete);
    }

    // 4. Delete Cart items + Cart (no cascade set on Cart_userId_fkey)
    const userCart = await prisma.cart.findUnique({ where: { userId } });
    if (userCart) {
      await prisma.cartItem.deleteMany({ where: { cartId: userCart.id } });
      await prisma.cart.delete({ where: { id: userCart.id } });
    }

    // 5. Delete User from Database (Cascade will handle Category/Product/Account/Session records)
    await prisma.user.delete({
      where: { id: userId }
    });

    return new Response(JSON.stringify({ message: "Account deleted successfully" }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error("Account deletion error:", error);
    return new Response("Failed to delete account", { status: 500 });
  }
}
