import { prisma } from '../lib/prisma';

export type CategoryCreatePayload = {
  name: string;
  slug: string;
  imageUrl?: string;
  parentId?: string;
};

class CategoryRepository {
  async getAllCategories() {
    return prisma.category.findMany({
      include: {
        parent: true,
        children: true,
        products: true,
      },
    });
  }

  async createCategory(data: CategoryCreatePayload) {
    return prisma.category.create({
      data,
    });
  }
}

export const categoryRepository = new CategoryRepository();
