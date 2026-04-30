import { prisma } from '@/prisma/client'
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'


export async function POST(req: NextRequest){
    try {
        const session = await getServerSession(authOptions)
        if(!session?.user?.id) return new Response('Unauthorized', {status: 401})
            
        const { name, categoryId, price, stock, description, image, images } = await req.json()

        if(!name || !categoryId) {
            return new Response("Product name and Category are required", { status: 400})
        }

        const product = await prisma.product.create({
            data: {
                name,
                description,
                image: image || (images && images.length > 0 ? images[0] : null),
                images: images || [],
                price: price ? parseFloat(price) : null,
                stock: stock ? parseInt(stock) : 0,
                categoryId: parseInt(categoryId),
                userId: parseInt(session.user.id as string),
            }
        })

        return NextResponse.json(product, {status: 201})
    } catch (error) {
        console.error("Error creating product:", error);
        return new Response("Failed to create product", { status: 500 });
    }
}


export async function GET(){
   const session = await getServerSession(authOptions)
   if(!session?.user?.id) return new Response('Unauthorized', {status: 401})
   
   const products = await prisma.product.findMany({
    where: { userId: parseInt(session.user.id as string) },
    include: { category: true }
   })
   return NextResponse.json(products)
}