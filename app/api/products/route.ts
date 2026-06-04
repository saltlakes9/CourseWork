import { NextRequest, NextResponse } from 'next/server';
import { productRepository, ProductCreatePayload } from '../../repositories/productRepository';

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get('search') ?? undefined;
    const brandIds = request.nextUrl.searchParams.getAll('brandId');
    const categoryIds = request.nextUrl.searchParams.getAll('categoryId');
    const genders = request.nextUrl.searchParams.getAll('gender');
    const concentrations = request.nextUrl.searchParams.getAll('concentration');
    const minPrice = request.nextUrl.searchParams.get('minPrice') ? parseFloat(request.nextUrl.searchParams.get('minPrice')!) : undefined;
    const maxPrice = request.nextUrl.searchParams.get('maxPrice') ? parseFloat(request.nextUrl.searchParams.get('maxPrice')!) : undefined;

    let products = await productRepository.getFilteredProducts({
      search,
      brandIds: brandIds.length > 0 ? brandIds : undefined,
      categoryIds: categoryIds.length > 0 ? categoryIds : undefined,
      genders: genders.length > 0 ? genders : undefined,
      concentrations: concentrations.length > 0 ? concentrations : undefined,
      minPrice,
      maxPrice,
    });

    // Filter by price after fetching (since Prisma can't filter by variant price directly in WHERE)
    if (minPrice !== undefined || maxPrice !== undefined) {
      products = products.filter((product) => {
        const minVariantPrice = Math.min(...product.variants.map((v) => Number(v.price)));
        const maxVariantPrice = Math.max(...product.variants.map((v) => Number(v.price)));
        if (minPrice !== undefined && maxVariantPrice < minPrice) return false;
        if (maxPrice !== undefined && minVariantPrice > maxPrice) return false;
        return true;
      });
    }

    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, brandId, categoryId, gender, concentration, releaseYear, mainImageUrl, isFeatured, isActive } = body;

    if (!name || !slug || !brandId) {
      return NextResponse.json({ error: 'name, slug, and brandId are required' }, { status: 400 });
    }

    const payload: ProductCreatePayload = {
      name,
      slug,
      description,
      brandId,
      categoryId,
      gender,
      concentration,
      releaseYear,
      mainImageUrl,
      isFeatured,
      isActive,
    };

    const product = await productRepository.createProduct(payload);

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}