import { Coupon } from '../../types';
import { initialCoupons } from '../mockData';
import { supabase, SUPABASE_CONFIGURED } from '../../lib/supabase';

class CouponRepository {
  private getStorage(): Coupon[] {
    try {
      const saved = localStorage.getItem('nova_coupons');
      return saved ? JSON.parse(saved) : initialCoupons;
    } catch {
      return initialCoupons;
    }
  }

  private saveStorage(coupons: Coupon[]): void {
    try {
      localStorage.setItem('nova_coupons', JSON.stringify(coupons));
    } catch (e) {
      console.error('Failed to save coupons', e);
    }
  }

  getCoupons(): Coupon[] {
    return this.getStorage();
  }

  async getCouponsAsync(): Promise<Coupon[]> {
    if (!SUPABASE_CONFIGURED || !supabase) {
      return this.getCoupons();
    }

    try {
      const { data, error } = await supabase.from('coupons').select('*');
      if (error || !data) return this.getCoupons();

      return data.map((c: any) => ({
        code: c.code,
        discountType: c.discount_type,
        value: Number(c.value),
        minOrderAmount: Number(c.min_order_amount || 0),
        expiryDate: c.expiry_date,
        usageLimit: c.usage_limit,
        usedCount: c.used_count,
        active: c.active
      }));
    } catch {
      return this.getCoupons();
    }
  }

  getCouponByCode(code: string): Coupon | null {
    const coupons = this.getStorage();
    return coupons.find(c => c.code.toUpperCase() === code.toUpperCase()) || null;
  }

  validateCoupon(code: string, cartTotal: number): { valid: boolean; discountAmount: number; message: string } {
    const coupon = this.getCouponByCode(code);
    if (!coupon) {
      return { valid: false, discountAmount: 0, message: 'Invalid coupon code.' };
    }
    if (!coupon.active) {
      return { valid: false, discountAmount: 0, message: 'This coupon is no longer active.' };
    }
    if (cartTotal < coupon.minOrderAmount) {
      return { valid: false, discountAmount: 0, message: `Minimum order amount of ₹${coupon.minOrderAmount.toLocaleString()} required.` };
    }

    let discountAmount = 0;
    if (coupon.discountType === 'fixed') {
      discountAmount = coupon.value;
    } else {
      discountAmount = Math.round((cartTotal * coupon.value) / 100);
    }

    return { valid: true, discountAmount, message: `Coupon "${coupon.code}" applied successfully!` };
  }

  createCoupon(coupon: Coupon): Coupon {
    const coupons = this.getStorage();
    const updated = [coupon, ...coupons];
    this.saveStorage(updated);
    return coupon;
  }

  deleteCoupon(code: string): boolean {
    const coupons = this.getStorage();
    const filtered = coupons.filter(c => c.code.toUpperCase() !== code.toUpperCase());
    if (filtered.length === coupons.length) return false;
    this.saveStorage(filtered);
    return true;
  }
}

export const couponRepository = new CouponRepository();
