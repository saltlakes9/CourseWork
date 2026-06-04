import { prisma } from '../lib/prisma';

export type BrandCreatePayload = {
  name: string;
  slug: string;
  logoUrl?: string;
  description?: string;
  country?: string;
};

class BrandRepository {
  async getAllBrands() {
    return prisma.brand.findMany({
      include: {
        products: true,
      },
    });
  }

  async createBrand(data: BrandCreatePayload) {
    return prisma.brand.create({
      data,
    });
  }
}

export const brandRepository = new BrandRepository();
