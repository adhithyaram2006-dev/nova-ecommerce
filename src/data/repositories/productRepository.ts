import { Product, ProductQuery } from '../../types';
import { initialProducts } from '../mockData';
import { z } from 'zod';
import { productSchema } from '../../validation/schemas';
import { supabase, SUPABASE_CONFIGURED } from '../../lib/supabase';

class ProductRepository {
  private getStorage(): Product[] {
    try {
      const saved = localStorage.getItem('nova_products');
      if (!saved) return initialProducts;
      if (
        saved.includes('/src/assets/images/') ||
        !saved.includes('"customization"') ||
        !saved.includes('"chassis-finish"')
      ) {
        localStorage.removeItem('nova_products');
        return initialProducts;
      }
      const parsed = JSON.parse(saved);
      const res = z.array(z.any()).safeParse(parsed);
      return res.success ? (parsed as Product[]) : initialProducts;
    } catch {
      return initialProducts;
    }
  }

  private saveStorage(products: Product[]): void {
    try {
      localStorage.setItem('nova_products', JSON.stringify(products));
    } catch (e) {
      console.error('Failed to save products', e);
    }
  }

  getProducts(query?: ProductQuery): Product[] {
    let products = this.getStorage();
    return this.applyQueryFilters(products, query);
  }

  async getProductsAsync(query?: ProductQuery): Promise<Product[]> {
    if (!SUPABASE_CONFIGURED || !supabase) {
      return this.getProducts(query);
    }

    let qBuilder = supabase.from('products').select(`
      *,
      categories(name, slug),
      product_images(image_url, alt_text, sort_order),
      product_variants(name, options)
    `);

    if (query?.search) {
      qBuilder = qBuilder.or(`name.ilike.%${query.search}%,description.ilike.%${query.search}%,brand.ilike.%${query.search}%`);
    }

    if (query?.category && query.category.toLowerCase() !== 'all') {
      qBuilder = qBuilder.eq('category_id', query.category);
    }

    if (query?.minPrice !== undefined) {
      qBuilder = qBuilder.gte('price', query.minPrice);
    }

    if (query?.maxPrice !== undefined) {
      qBuilder = qBuilder.lte('price', query.maxPrice);
    }

    if (query?.rating !== undefined) {
      qBuilder = qBuilder.gte('rating', query.rating);
    }

    if (query?.availability === 'in-stock') {
      qBuilder = qBuilder.gt('stock', 0);
    } else if (query?.availability === 'out-of-stock') {
      qBuilder = qBuilder.eq('stock', 0);
    }

    const { data, error } = await qBuilder;
    if (error) {
      throw new Error(`Database error fetching products: ${error.message}`);
    }

    let mappedProducts: Product[] = (data || []).map((row: any) => this.mapDbProduct(row));
    return this.applyClientSort(mappedProducts, query?.sort);
  }

  async getProductByIdAsync(id: string): Promise<Product | null> {
    if (!SUPABASE_CONFIGURED || !supabase) {
      return this.getProductById(id);
    }

    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categories(name, slug),
        product_images(image_url, alt_text, sort_order),
        product_variants(name, options)
      `)
      .eq('id', id)
      .single();

    if (error) {
      throw new Error(`Database error fetching product: ${error.message}`);
    }

    return data ? this.mapDbProduct(data) : null;
  }

  async getProductBySlugAsync(slug: string): Promise<Product | null> {
    if (!SUPABASE_CONFIGURED || !supabase) {
      return this.getProductBySlug(slug);
    }

    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        categories(name, slug),
        product_images(image_url, alt_text, sort_order),
        product_variants(name, options)
      `)
      .eq('slug', slug)
      .single();

    if (error) {
      throw new Error(`Database error fetching product by slug: ${error.message}`);
    }

    return data ? this.mapDbProduct(data) : null;
  }

  private mapDbProduct(row: any): Product {
    const images = row.product_images
      ? row.product_images.sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0)).map((img: any) => img.image_url)
      : [];

    const variants = row.product_variants
      ? row.product_variants.map((v: any) => ({ name: v.name, options: v.options }))
      : [];

    return {
      id: row.id,
      slug: row.slug,
      brand: row.brand || 'NOVA',
      name: row.name,
      category: row.categories?.name || row.category_id || 'General',
      subcategory: row.subcategory || 'Electronics',
      price: Number(row.price),
      compareAtPrice: Number(row.compare_at_price || row.price),
      discountPercentage: row.discount_percentage || 0,
      rating: Number(row.rating || 0),
      reviewCount: row.review_count || 0,
      description: row.description || '',
      shortDescription: row.short_description || '',
      images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'],
      colors: [{ name: 'Default', hex: '#111111' }],
      variants,
      stock: row.stock,
      sku: row.sku || 'NVA-001',
      features: ['Precision Engineering', 'Adaptive Technology', '1 Year Warranty'],
      specifications: [{ label: 'Brand', value: row.brand || 'NOVA' }],
      shippingInfo: 'Free delivery on orders over ₹2,999.',
      warranty: '1 Year Manufacturer Warranty.',
      tags: [row.categories?.name || 'Tech'],
      isNew: row.is_new || false,
      isFeatured: row.is_featured || false,
      isBestSeller: row.is_best_seller || false,
      isOnSale: row.is_on_sale || false
    };
  }

  private applyQueryFilters(products: Product[], query?: ProductQuery): Product[] {
    let filtered = [...products];
    if (!query) return filtered;

    if (query.search) {
      const q = query.search.toLowerCase();
      filtered = filtered.filter(
        p =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (query.category && query.category.toLowerCase() !== 'all') {
      const cat = query.category.toLowerCase();
      filtered = filtered.filter(p => p.category.toLowerCase() === cat);
    }

    if (query.minPrice !== undefined) {
      filtered = filtered.filter(p => p.price >= query.minPrice!);
    }

    if (query.maxPrice !== undefined) {
      filtered = filtered.filter(p => p.price <= query.maxPrice!);
    }

    if (query.rating !== undefined) {
      filtered = filtered.filter(p => p.rating >= query.rating!);
    }

    if (query.availability === 'in-stock') {
      filtered = filtered.filter(p => p.stock > 0);
    } else if (query.availability === 'out-of-stock') {
      filtered = filtered.filter(p => p.stock === 0);
    }

    return this.applyClientSort(filtered, query.sort);
  }

  private applyClientSort(products: Product[], sort?: string): Product[] {
    if (!sort) return products;
    const sorted = [...products];
    switch (sort) {
      case 'price-low':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        sorted.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
      case 'popular':
        sorted.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      default:
        break;
    }
    return sorted;
  }

  getProductById(id: string): Product | null {
    const products = this.getStorage();
    return products.find(p => p.id === id) || null;
  }

  getProductBySlug(slug: string): Product | null {
    const products = this.getStorage();
    return products.find(p => p.slug === slug) || null;
  }

  getProductsByCategory(category: string, subcategory?: string): Product[] {
    return this.getProducts({ category, subcategory });
  }

  getFeaturedProducts(limit = 8): Product[] {
    const products = this.getStorage();
    return products.filter(p => p.isFeatured).slice(0, limit);
  }

  getBestSellingProducts(limit = 8): Product[] {
    const products = this.getStorage();
    return products.filter(p => p.isBestSeller).slice(0, limit);
  }

  getNewProducts(limit = 8): Product[] {
    const products = this.getStorage();
    return products.filter(p => p.isNew).slice(0, limit);
  }

  searchProducts(query: string): Product[] {
    return this.getProducts({ search: query });
  }

  getRelatedProducts(product: Product, limit = 4): Product[] {
    const products = this.getStorage();
    return products
      .filter(p => p.category === product.category && p.id !== product.id)
      .slice(0, limit);
  }

  createProduct(productData: Omit<Product, 'id' | 'slug'>): Product {
    const parseRes = productSchema.safeParse(productData);
    if (!parseRes.success) {
      throw new Error(parseRes.error.issues[0].message);
    }
    const products = this.getStorage();
    const id = productData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const slug = id;
    const newProduct: Product = { ...productData, id, slug };
    const updated = [newProduct, ...products];
    this.saveStorage(updated);
    return newProduct;
  }

  updateProduct(updatedProduct: Product): Product {
    const products = this.getStorage();
    const updated = products.map(p => (p.id === updatedProduct.id ? updatedProduct : p));
    this.saveStorage(updated);
    return updatedProduct;
  }

  deleteProduct(id: string): boolean {
    const products = this.getStorage();
    const filtered = products.filter(p => p.id !== id);
    if (filtered.length === products.length) return false;
    this.saveStorage(filtered);
    return true;
  }
}

export const productRepository = new ProductRepository();
