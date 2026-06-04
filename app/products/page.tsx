'use client';

import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Suspense, useState } from 'react';

import { Prisma } from '@/app/generated/prisma/client';

import classes from './page.module.scss';

export type Product = Prisma.ProductGetPayload<{
  include: {
    brand: true;
    category: true;
    variants: true;
    images: true;
  };
}>;

export default function ProductsPage() {
  return (
    <Suspense fallback={<div>Loading products...</div>}>
      <ProductsClient />
    </Suspense>
  );
}

type FiltersState = {
  search: string;
  brandIds: string[];
  categoryIds: string[];
  genders: string[];
  concentrations: string[];
  minPrice?: number;
  maxPrice?: number;
};

async function fetchFilterOptions(): Promise<{
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
}> {
  const response = await fetch('/api/filters');
  if (!response.ok) {
    throw new Error('Failed to load filter options');
  }
  return response.json();
}

async function fetchProducts(filters: FiltersState): Promise<Product[]> {
  const params = new URLSearchParams();
  if (filters.search) params.append('search', filters.search);
  filters.brandIds.forEach((id) => params.append('brandId', id));
  filters.categoryIds.forEach((id) => params.append('categoryId', id));
  filters.genders.forEach((g) => params.append('gender', g));
  filters.concentrations.forEach((c) => params.append('concentration', c));
  if (filters.minPrice) params.append('minPrice', filters.minPrice.toString());
  if (filters.maxPrice) params.append('maxPrice', filters.maxPrice.toString());

  const url = `/api/products?${params.toString()}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to load products');
  }
  return response.json();
}

function ProductsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [uiFilters, setUiFilters] = useState<FiltersState>({
    search: searchParams?.get('search')?.trim() ?? '',
    brandIds: searchParams?.getAll('brandId') ?? [],
    categoryIds: searchParams?.getAll('categoryId') ?? [],
    genders: searchParams?.getAll('gender') ?? [],
    concentrations: searchParams?.getAll('concentration') ?? [],
    minPrice: searchParams?.get('minPrice')
      ? parseFloat(searchParams.get('minPrice')!)
      : undefined,
    maxPrice: searchParams?.get('maxPrice')
      ? parseFloat(searchParams.get('maxPrice')!)
      : undefined,
  });
  const [debouncedFilters, setDebouncedFilters] =
    useState<FiltersState>(uiFilters);

  // Apply filters only when user clicks the Apply button
  const applyFilters = () => {
    setDebouncedFilters(uiFilters);
    const params = new URLSearchParams();
    if (uiFilters.search) params.append('search', uiFilters.search);
    uiFilters.brandIds.forEach((id) => params.append('brandId', id));
    uiFilters.categoryIds.forEach((id) => params.append('categoryId', id));
    uiFilters.genders.forEach((g) => params.append('gender', g));
    uiFilters.concentrations.forEach((c) => params.append('concentration', c));
    if (uiFilters.minPrice != null)
      params.append('minPrice', uiFilters.minPrice.toString());
    if (uiFilters.maxPrice != null)
      params.append('maxPrice', uiFilters.maxPrice.toString());
    router.push(`/products${params.toString() ? '?' + params.toString() : ''}`);
  };

  const { data: filterOptions } = useQuery({
    queryKey: ['filterOptions'],
    queryFn: fetchFilterOptions,
  });

  const { data, isLoading, isError, error } = useQuery<Product[], Error>({
    queryKey: ['products', debouncedFilters],
    queryFn: () => fetchProducts(debouncedFilters),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const handleFilterChange = (
    key: keyof FiltersState,
    value: string | string[] | number | undefined
  ) => {
    setUiFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleCheckboxChange = (
    key: 'brandIds' | 'categoryIds' | 'genders' | 'concentrations',
    id: string
  ) => {
    setUiFilters((prev) => ({
      ...prev,
      [key]: prev[key].includes(id)
        ? prev[key].filter((item) => item !== id)
        : [...prev[key], id],
    }));
  };

  if (isLoading) {
    return <div>Loading products...</div>;
  }

  if (isError) {
    return <div>Error loading products: {error?.message}</div>;
  }

  return (
    <div className={classes.pageContainer}>
      <h1 className={classes.header}>Products</h1>
      <div className={classes.contentWrapper}>
        <aside className={classes.filterPanel}>
          <h2 className={classes.filterTitle}>Filters</h2>

          {/* Search */}
          <div className={classes.filterGroup}>
            <label className={classes.filterLabel}>Search</label>
            <input
              type="text"
              className={classes.filterInput}
              value={uiFilters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Product name"
            />
          </div>

          {/* Brands */}
          {filterOptions?.brands && filterOptions.brands.length > 0 && (
            <div className={classes.filterGroup}>
              <label className={classes.filterLabel}>Brands</label>
              <div className={classes.filterOptions}>
                {filterOptions.brands.map((brand) => (
                  <label key={brand.id} className={classes.filterCheckbox}>
                    <input
                      type="checkbox"
                      checked={uiFilters.brandIds.includes(brand.id)}
                      onChange={() =>
                        handleCheckboxChange('brandIds', brand.id)
                      }
                    />
                    {brand.name}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Categories */}
          {filterOptions?.categories && filterOptions.categories.length > 0 && (
            <div className={classes.filterGroup}>
              <label className={classes.filterLabel}>Categories</label>
              <div className={classes.filterOptions}>
                {filterOptions.categories.map((category) => (
                  <label key={category.id} className={classes.filterCheckbox}>
                    <input
                      type="checkbox"
                      checked={uiFilters.categoryIds.includes(category.id)}
                      onChange={() =>
                        handleCheckboxChange('categoryIds', category.id)
                      }
                    />
                    {category.name}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Gender */}
          <div className={classes.filterGroup}>
            <label className={classes.filterLabel}>Gender</label>
            <div className={classes.filterOptions}>
              {['men', 'women', 'unisex'].map((gender) => (
                <label key={gender} className={classes.filterCheckbox}>
                  <input
                    type="checkbox"
                    checked={uiFilters.genders.includes(gender)}
                    onChange={() => handleCheckboxChange('genders', gender)}
                  />
                  {gender.charAt(0).toUpperCase() + gender.slice(1)}
                </label>
              ))}
            </div>
          </div>

          {/* Concentration */}
          <div className={classes.filterGroup}>
            <label className={classes.filterLabel}>Concentration</label>
            <div className={classes.filterOptions}>
              {['EDT', 'EDP', 'PARFUM', 'COLOGNE', 'ELIXIR'].map(
                (concentration) => (
                  <label key={concentration} className={classes.filterCheckbox}>
                    <input
                      type="checkbox"
                      checked={uiFilters.concentrations.includes(concentration)}
                      onChange={() =>
                        handleCheckboxChange('concentrations', concentration)
                      }
                    />
                    {concentration}
                  </label>
                )
              )}
            </div>
          </div>

          {/* Price Range */}
          <div className={classes.filterGroup}>
            <label className={classes.filterLabel}>Price Range</label>
            <div className={classes.priceInputs}>
              <input
                type="number"
                className={classes.filterInput}
                placeholder="Min"
                value={uiFilters.minPrice ?? ''}
                onChange={(e) =>
                  handleFilterChange(
                    'minPrice',
                    e.target.value ? parseFloat(e.target.value) : undefined
                  )
                }
              />
              <input
                type="number"
                className={classes.filterInput}
                placeholder="Max"
                value={uiFilters.maxPrice ?? ''}
                onChange={(e) =>
                  handleFilterChange(
                    'maxPrice',
                    e.target.value ? parseFloat(e.target.value) : undefined
                  )
                }
              />
            </div>
          </div>

          <button
            type="button"
            className={classes.applyButton}
            onClick={applyFilters}
          >
            Apply
          </button>
        </aside>

        <div className={classes.mainContent}>
          {data?.length ? (
            <ul className={classes.productsGrid}>
              {data.map((product) => (
                <li key={product.id} className={classes.productCard}>
                  <Link
                    href={`/products/${product.slug}`}
                    className={classes.productLink}
                  >
                    {(() => {
                      const imgSrc = product.mainImageUrl ?? '/logo.png';
                      const initialFallback = imgSrc.includes('/logo.png');
                      return (
                        <img
                          src={imgSrc}
                          alt={product.name}
                          onError={(e) => {
                            const t = e.currentTarget as HTMLImageElement;
                            t.onerror = null;
                            t.src = '/logo.png';
                            t.classList.add(classes.productImageFallback);
                          }}
                          className={
                            initialFallback
                              ? `${classes.productImage} ${classes.productImageFallback}`
                              : classes.productImage
                          }
                        />
                      );
                    })()}
                    <h2 className={classes.productTitle}>{product.name}</h2>
                    {product.brand && (
                      <p className={classes.productInfo}>
                        Brand: {product.brand.name}
                      </p>
                    )}
                    {product.category && (
                      <p className={classes.productInfo}>
                        Category: {product.category.name}
                      </p>
                    )}
                    {product.description && (
                      <p className={classes.productInfo}>
                        {product.description}
                      </p>
                    )}
                    {product.variants[0]?.price != null && (
                      <p className={classes.productPrice}>
                        Price: ${product.variants[0].price.toString()}
                      </p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className={classes.noProducts}>No products found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
