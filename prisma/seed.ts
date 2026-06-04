import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../app/generated/prisma/client';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is required to run the seed script.');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.inventoryLog.deleteMany();
  await prisma.productNote.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.review.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.address.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.user.deleteMany();

  const users: any[] = [];
  const baseUsers = [
    {
      firstName: 'Alice',
      lastName: 'Marin',
      email: 'alice@example.com',
      passwordHash: 'hashed-password-alice',
      phone: '+1234567890',
      role: 'customer',
      addresses: [
        {
          country: 'United States',
          city: 'New York',
          region: 'NY',
          postalCode: '10001',
          street: 'Madison Avenue',
          houseNumber: '10',
          apartment: '5A',
          isDefault: true,
        },
      ],
    },
    {
      firstName: 'Mila',
      lastName: 'Stone',
      email: 'admin@example.com',
      passwordHash: 'hashed-password-admin',
      phone: '+1230987654',
      role: 'admin',
      isActive: true,
      addresses: [],
    },
  ];

  const citySamples = [
    { city: 'Paris', country: 'France', region: 'Île-de-France', postalCode: '75001' },
    { city: 'Stockholm', country: 'Sweden', region: 'Stockholm', postalCode: '111 21' },
    { city: 'London', country: 'United Kingdom', region: 'Greater London', postalCode: 'SW1A 1AA' },
    { city: 'Tokyo', country: 'Japan', region: 'Tokyo', postalCode: '100-0001' },
    { city: 'Milan', country: 'Italy', region: 'Lombardy', postalCode: '20121' },
  ];

  for (let i = 0; i < 18; i += 1) {
    const idx = i % citySamples.length;
    const cityData = citySamples[idx];
    baseUsers.push({
      firstName: `User${i + 1}`,
      lastName: `Perfume${i + 1}`,
      email: `user${i + 1}@example.com`,
      passwordHash: `hashed-password-${i + 1}`,
      phone: `+1555000${100 + i}`,
      role: 'customer',
      addresses: [
        {
          country: cityData.country,
          city: cityData.city,
          region: cityData.region,
          postalCode: cityData.postalCode,
          street: `${i + 1} Main Street`,
          houseNumber: `${10 + i}`,
          apartment: `${i + 1}B`,
          isDefault: true,
        },
        {
          country: cityData.country,
          city: cityData.city,
          region: cityData.region,
          postalCode: cityData.postalCode,
          street: `${i + 2} Oak Avenue`,
          houseNumber: `${20 + i}`,
          apartment: `${i + 2}C`,
          isDefault: false,
        },
      ],
    });
  }

  for (const userData of baseUsers) {
    const user = await prisma.user.create({
      data: {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        passwordHash: userData.passwordHash,
        phone: userData.phone,
        role: userData.role as any,
        isActive: userData.isActive ?? true,
        addresses: userData.addresses.length
          ? { create: userData.addresses }
          : undefined,
      },
    });
    users.push(user);
  }

  const brandNames = [
    'Maison de Fleur',
    'Nordic Essence',
    'Velvet Bloom',
    'Luna Scent',
    'Golden Oud',
    'Ocean Drift',
    'Silk Petal',
    'Amber Light',
    'Ivory Mist',
    'Celestial Noir',
  ];

  const brands: any[] = [];
  for (let i = 0; i < brandNames.length; i += 1) {
    const name = brandNames[i];
    const brand = await prisma.brand.create({
      data: {
        name,
        slug: name.toLowerCase().replace(/\s+/g, '-'),
        logoUrl: `https://example.com/logos/${name.toLowerCase().replace(/\s+/g, '-')}.png`,
        description: `Signature collection from ${name}, crafted for modern perfume lovers.`,
        country: ['France', 'Sweden', 'Italy', 'Japan', 'United States'][i % 5],
      },
    });
    brands.push(brand);
  }

  const categoryNames = [
    'Fragrance',
    'Unisex',
    'Women',
    'Men',
    'Luxury',
    'Fresh',
    'Floral',
    'Oriental',
    'Citrus',
    'Woody',
  ];

  const categories: any[] = [];
  const fragranceCategory = await prisma.category.create({
    data: {
      name: categoryNames[0],
      slug: 'fragrance',
      imageUrl: 'https://example.com/categories/fragrance.jpg',
    },
  });
  categories.push(fragranceCategory);

  for (let i = 1; i < categoryNames.length; i += 1) {
    const name = categoryNames[i];
    const category = await prisma.category.create({
      data: {
        name,
        slug: name.toLowerCase(),
        imageUrl: `https://example.com/categories/${name.toLowerCase()}.jpg`,
        parentId: fragranceCategory.id,
      },
    });
    categories.push(category);
  }

  const notesByType = {
    top: ['Bergamot', 'Lemon', 'Grapefruit', 'Pink Pepper', 'Mint'],
    middle: ['Jasmine', 'Rose', 'Lavender', 'Cedar', 'Violet'],
    base: ['Amber', 'Musk', 'Vanilla', 'Patchouli', 'Sandalwood'],
  } as const;

  const genderOptions = ['men', 'women', 'unisex'] as const;
  const concentrationOptions = ['EDT', 'EDP', 'PARFUM', 'COLOGNE', 'ELIXIR'] as const;

  const products: any[] = [];
  const productVariants: any[] = [];

  for (let i = 0; i < 30; i += 1) {
    const brand = brands[i % brands.length];
    const category = categories[(i % (categories.length - 1)) + 1];
    const baseName = `${brand.name} ${category.name} ${i + 1}`;
    const slug = baseName.toLowerCase().replace(/\s+/g, '-');
    const product = await prisma.product.create({
      data: {
        brandId: brand.id,
        categoryId: category.id,
        name: baseName,
        slug,
        description: `A ${category.name.toLowerCase()} perfume with ${notesByType.top[i % notesByType.top.length].toLowerCase()} and ${notesByType.base[i % notesByType.base.length].toLowerCase()}.`,
        gender: genderOptions[i % genderOptions.length],
        concentration: concentrationOptions[i % concentrationOptions.length],
        releaseYear: 2021 + (i % 4),
        mainImageUrl: `https://example.com/products/${slug}.jpg`,
        isFeatured: i % 5 === 0,
        variants: {
          create: [
            {
              sizeMl: 50,
              sku: `${slug.toUpperCase()}-50`,
              price: `${79.99 + i * 1.5}`,
              discountPrice: i % 3 === 0 ? `${69.99 + i * 1.2}` : null,
              stockQuantity: 10 + i * 2,
              barcode: `0000000000${100 + i}`,
              weightGrams: `${120 + i * 4}`,
            },
            {
              sizeMl: 100,
              sku: `${slug.toUpperCase()}-100`,
              price: `${129.99 + i * 1.5}`,
              stockQuantity: 8 + i,
              barcode: `0000000000${200 + i}`,
              weightGrams: `${220 + i * 4}`,
            },
          ],
        },
        images: {
          create: [
            {
              imageUrl: `https://example.com/products/${slug}-1.jpg`,
              sortOrder: 0,
              isMain: true,
            },
            {
              imageUrl: `https://example.com/products/${slug}-2.jpg`,
              sortOrder: 1,
            },
          ],
        },
        productNotes: {
          create: [
            { type: 'top', noteName: notesByType.top[i % notesByType.top.length] },
            { type: 'middle', noteName: notesByType.middle[i % notesByType.middle.length] },
            { type: 'base', noteName: notesByType.base[i % notesByType.base.length] },
          ],
        },
      },
      include: { variants: true },
    });
    products.push(product);
    productVariants.push(...product.variants);
  }

  const coupons: any[] = [];
  for (let i = 0; i < 12; i += 1) {
    const coupon = await prisma.coupon.create({
      data: {
        code: `PROMO${i + 1}`,
        type: i % 2 === 0 ? 'percentage' : 'fixed',
        value: i % 2 === 0 ? '15.00' : '20.00',
        minOrderAmount: '80.00',
        usageLimit: 100,
        usedCount: i * 2,
        expiresAt: new Date(new Date().setMonth(new Date().getMonth() + 2 + i)),
        isActive: true,
      },
    });
    coupons.push(coupon);
  }

  const getRandomItem = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

  for (let i = 0; i < 25; i += 1) {
    const user = users[(i + 2) % users.length];
    const shippingAddress = await prisma.address.findFirst({
      where: { userId: user.id, isDefault: true },
    });
    const billingAddress = await prisma.address.findFirst({
      where: { userId: user.id, isDefault: false },
    });
    const selectedVariants = [
      getRandomItem(productVariants),
      getRandomItem(productVariants),
    ].filter(Boolean);

    await prisma.order.create({
      data: {
        userId: user.id,
        couponId: getRandomItem(coupons).id,
        status: getRandomItem(['paid', 'shipped', 'delivered', 'processing']),
        paymentStatus: getRandomItem(['paid', 'pending', 'refunded']),
        shippingStatus: getRandomItem(['packed', 'shipped', 'delivered']),
        subtotal: selectedVariants
          .reduce((sum, variant) => sum + parseFloat(variant.price.toString()), 0)
          .toFixed(2),
        shippingCost: '12.00',
        discountAmount: '10.00',
        totalAmount: selectedVariants
          .reduce((sum, variant) => sum + parseFloat(variant.price.toString()), 0)
          .toFixed(2),
        currency: 'USD',
        shippingAddressId: shippingAddress?.id,
        billingAddressId: billingAddress?.id ?? shippingAddress?.id,
        paymentMethod: 'Credit Card',
        notes: 'Seed order for testing.',
        orderItems: {
          create: selectedVariants.map((variant) => ({
            productVariantId: variant.id,
            productName: products.find((p) => p.id === variant.productId)?.name ?? 'Perfume',
            brandName: brands.find((b) => b.id === products.find((p) => p.id === variant.productId)?.brandId)?.name ?? 'Brand',
            variantSizeMl: variant.sizeMl,
            sku: variant.sku,
            quantity: 1,
            unitPrice: variant.price,
            totalPrice: variant.price,
          })),
        },
      },
    });
  }

  for (let i = 0; i < 30; i += 1) {
    const user = users[i % users.length];
    await prisma.cart.create({
      data: {
        userId: user.id,
        cartItems: {
          create: [
            {
              productVariantId: getRandomItem(productVariants).id,
              quantity: 1 + (i % 3),
            },
          ],
        },
      },
    });
  }

  const reviewKeys = new Set<string>();
  let reviewCreated = 0;
  for (let i = 0; reviewCreated < 40 && i < users.length * products.length; i += 1) {
    const user = users[i % users.length];
    const product = products[i % products.length];
    const key = `${user.id}-${product.id}`;
    if (reviewKeys.has(key)) {
      continue;
    }
    reviewKeys.add(key);
    await prisma.review.create({
      data: {
        userId: user.id,
        productId: product.id,
        rating: 3 + (i % 3),
        title: `${product.name} review ${reviewCreated + 1}`,
        comment: `This is a thoughtful review for ${product.name}.`,
      },
    });
    reviewCreated += 1;
  }

  const wishlistKeys = new Set<string>();
  let wishlistCreated = 0;
  for (let i = 0; wishlistCreated < 35 && i < users.length * products.length; i += 1) {
    const user = users[i % users.length];
    const product = products[(i + 3) % products.length];
    const key = `${user.id}-${product.id}`;
    if (wishlistKeys.has(key)) {
      continue;
    }
    wishlistKeys.add(key);
    await prisma.wishlistItem.create({
      data: {
        userId: user.id,
        productId: product.id,
      },
    });
    wishlistCreated += 1;
  }

  for (let i = 0; i < 40; i += 1) {
    const variant = getRandomItem(productVariants);
    await prisma.inventoryLog.create({
      data: {
        productVariantId: variant.id,
        changeAmount: 10 + (i % 5),
        reason: 'Seed stock adjustment',
      },
    });
  }

  console.log('Seed data created successfully.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });