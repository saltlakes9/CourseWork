import { NextRequest, NextResponse } from 'next/server';
import { brandRepository, BrandCreatePayload } from '../../repositories/brandRepository';

export async function GET() {
  try {
    const brands = await brandRepository.getAllBrands();
    return NextResponse.json(brands);
  } catch (error) {
    console.error('Error fetching brands:', error);
    return NextResponse.json({ error: 'Failed to fetch brands' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, logoUrl, description, country } = body;

    if (!name || !slug) {
      return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 });
    }

    const payload: BrandCreatePayload = {
      name,
      slug,
      logoUrl,
      description,
      country,
    };

    const brand = await brandRepository.createBrand(payload);

    return NextResponse.json(brand, { status: 201 });
  } catch (error) {
    console.error('Error creating brand:', error);
    return NextResponse.json({ error: 'Failed to create brand' }, { status: 500 });
  }
}