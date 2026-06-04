import { NextResponse } from 'next/server';
import { brandRepository } from '../../repositories/brandRepository';
import { categoryRepository } from '../../repositories/categoryRepository';

export async function GET() {
  try {
    const [brands, categories] = await Promise.all([
      brandRepository.getAllBrands(),
      categoryRepository.getAllCategories(),
    ]);

    return NextResponse.json({
      brands: brands.map((b) => ({ id: b.id, name: b.name })),
      categories: categories.map((c) => ({ id: c.id, name: c.name })),
    });
  } catch (error) {
    console.error('Error fetching filter options:', error);
    return NextResponse.json({ error: 'Failed to fetch filter options' }, { status: 500 });
  }
}
