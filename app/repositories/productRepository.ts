import { prisma } from '../lib/prisma';
import type { GenderType, PerfumeConcentration } from '../generated/prisma/enums';

export type ProductCreatePayload = {
  name: string;
  slug: string;
  description?: string;
  brandId: string;
  categoryId?: string;
  gender?: GenderType;
  concentration?: PerfumeConcentration;
  releaseYear?: number;
  mainImageUrl?: string;
  isFeatured?: boolean;
  isActive?: boolean;
};

export type ProductFilterParams = {
  search?: string;
  brandIds?: string[];
  categoryIds?: string[];
  genders?: string[];
  concentrations?: string[];
  minPrice?: number;
  maxPrice?: number;
};

class ProductRepository {
  async getAllProducts(search?: string) {
    return prisma.product.findMany({
      where: search
        ? {
            name: {
              contains: search,
              mode: 'insensitive',
            },
          }
        : undefined,
      include: {
        brand: true,
        category: true,
        variants: true,
      },
    });
  }

  async getFilteredProducts(filters: ProductFilterParams) {
    return prisma.product.findMany({
      where: {
        AND: [
          filters.search
            ? {
                name: {
                  contains: filters.search,
                  mode: 'insensitive',
                },
              }
            : {},
          filters.brandIds?.length ? { brandId: { in: filters.brandIds } } : {},
          filters.categoryIds?.length ? { categoryId: { in: filters.categoryIds } } : {},
          filters.genders?.length ? { gender: { in: filters.genders as any } } : {},
          filters.concentrations?.length ? { concentration: { in: filters.concentrations as any } } : {},
        ],
      },
      include: {
        brand: true,
        category: true,
        variants: true,
      },
    });
  }

  async getProductBySlug(slug: string) {
    return prisma.product.findUnique({
      where: { slug },
      include: {
        brand: true,
        category: true,
        variants: true,
      },
    });
  }

  async createProduct(data: ProductCreatePayload) {
    return prisma.product.create({
      data,
      include: {
        brand: true,
        category: true,
        variants: true,
      },
    });
  }
}

export const productRepository = new ProductRepository();
