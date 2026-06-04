'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';

import { Prisma } from '@/app/generated/prisma/client';
import { useCart } from '../../context/CartContext';

import classes from './page.module.scss';

export type Product = Prisma.ProductGetPayload<{
  include: {
    brand: true;
    category: true;
    variants: true;
    images: true;
  };
}>;

async function fetchProduct(productId: string): Promise<Product> {
  const response = await fetch(`/api/products/${productId}`);
  if (!response.ok) {
    throw new Error('Failed to load product');
  }
  return response.json();
}

export default function ProductPage() {
  const params = useParams();
  const productId = params.slug as string;

  const { data, isLoading, isError, error } = useQuery<Product, Error>({
    queryKey: ['product', productId],
    queryFn: () => fetchProduct(productId),
    enabled: !!productId,
  });

  const { addToCart } = useCart();

  if (isLoading) {
    return <div className={classes.loading}>Loading product...</div>;
  }

  if (isError) {
    return (
      <div className={classes.error}>
        Error loading product: {error?.message}
      </div>
    );
  }

  if (!data) {
    return <div className={classes.notFound}>Product not found</div>;
  }

  const selectedVariant = data.variants?.[0];
  const price = Number(
    selectedVariant?.discountPrice ?? selectedVariant?.price ?? 0
  );
  const cartItemId = `${data.id}-${selectedVariant?.id ?? 'default'}`;

  const handleAddToCart = () => {
    addToCart({
      id: cartItemId,
      productId: data.id,
      name: data.name,
      price,
      image: data.mainImageUrl ?? '/logo.png',
    });
  };

  return (
    <div className={classes.container}>
      <div className={classes.productLayout}>
        {/* Product Image */}
        <div className={classes.imageSection}>
          {(() => {
            const imgSrc = data.mainImageUrl ?? '/logo.png';
            const initialFallback = imgSrc.includes('/logo.png');
            return (
              <img
                src={imgSrc}
                alt={data.name}
                className={
                  initialFallback
                    ? `${classes.productImage} ${classes.productImageFallback}`
                    : classes.productImage
                }
                onError={(e) => {
                  const t = e.currentTarget as HTMLImageElement;
                  t.onerror = null;
                  t.src = '/logo.png';
                  t.classList.add(classes.productImageFallback);
                }}
              />
            );
          })()}
        </div>

        {/* Product Info */}
        <div className={classes.infoSection}>
          <div className={classes.productHeader}>
            <h1 className={classes.productTitle}>{data.name}</h1>
            {data.isFeatured && (
              <span className={classes.featuredBadge}>Featured</span>
            )}
          </div>

          <div className={classes.brandCategory}>
            {data.brand && (
              <p className={classes.infoText}>
                <span className={classes.detailLabel}>Brand:</span>{' '}
                {data.brand.name}
              </p>
            )}
            {data.category && (
              <p className={classes.infoText}>
                <span className={classes.detailLabel}>Category:</span>{' '}
                {data.category.name}
              </p>
            )}
          </div>

          {data.description && (
            <div className={classes.descriptionSection}>
              <h2 className={classes.sectionTitle}>Description</h2>
              <p className={classes.description}>{data.description}</p>
            </div>
          )}

          <div className={classes.detailsGrid}>
            <div>
              <span className={classes.detailLabel}>Gender:</span> {data.gender}
            </div>
            {data.concentration && (
              <div>
                <span className={classes.detailLabel}>Concentration:</span>{' '}
                {data.concentration}
              </div>
            )}
            {data.releaseYear && (
              <div>
                <span className={classes.detailLabel}>Release Year:</span>{' '}
                {data.releaseYear}
              </div>
            )}
            <div>
              <span className={classes.detailLabel}>Active:</span>{' '}
              {data.isActive ? 'Yes' : 'No'}
            </div>
          </div>
          <div className={classes.BuySection}>
            <button
              type="button"
              className={classes.BuyButton}
              onClick={handleAddToCart}
            >
              BUY
            </button>
          </div>
        </div>
      </div>

      {/* Variants Section */}
      {data.variants && data.variants.length > 0 && (
        <div className={classes.variantsSection}>
          <h2 className={classes.variantsTitle}>Variants</h2>
          <div className={classes.variantsGrid}>
            {data.variants.map((variant) => (
              <div key={variant.id} className={classes.variantCard}>
                <p className={classes.variantSize}>{variant.sizeMl}ml</p>
                <p className={classes.variantPrice}>
                  <span className={classes.detailLabel}>Price:</span> $
                  {variant.price.toString()}
                </p>
                {variant.discountPrice && (
                  <p className={classes.variantDiscount}>
                    <span className={classes.detailLabel}>Discount Price:</span>{' '}
                    ${variant.discountPrice.toString()}
                  </p>
                )}
                <p className={classes.variantDetail}>
                  <span className={classes.detailLabel}>Stock:</span>{' '}
                  {variant.stockQuantity}
                </p>
                <p className={classes.variantDetail}>
                  <span className={classes.detailLabel}>SKU:</span>{' '}
                  {variant.sku}
                </p>
                {variant.barcode && (
                  <p className={classes.variantDetail}>
                    <span className={classes.detailLabel}>Barcode:</span>{' '}
                    {variant.barcode}
                  </p>
                )}
                {variant.weightGrams && (
                  <p className={classes.variantDetail}>
                    <span className={classes.detailLabel}>Weight:</span>{' '}
                    {variant.weightGrams.toString()}g
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Additional Details */}
      <div className={classes.detailsSection}>
        <h2 className={classes.detailsTitle}>Product Details</h2>
        <div className={classes.detailsGridFull}>
          <div>
            <span className={classes.detailLabel}>ID:</span> {data.id}
          </div>
          <div>
            <span className={classes.detailLabel}>Slug:</span> {data.slug}
          </div>
          <div>
            <span className={classes.detailLabel}>Created:</span>{' '}
            {new Date(data.createdAt).toLocaleDateString()}
          </div>
          <div>
            <span className={classes.detailLabel}>Updated:</span>{' '}
            {new Date(data.updatedAt).toLocaleDateString()}
          </div>
        </div>
      </div>
    </div>
  );
}
