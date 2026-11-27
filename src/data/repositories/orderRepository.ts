import { Order } from '../../types';
import { initialOrders } from '../mockData';
import { supabase, SUPABASE_CONFIGURED } from '../../lib/supabase';

class OrderRepository {
  private getStorage(): Order[] {
    try {
      const saved = localStorage.getItem('nova_orders');
      return saved ? JSON.parse(saved) : initialOrders;
    } catch {
      return initialOrders;
    }
  }

  private saveStorage(orders: Order[]): void {
    try {
      localStorage.setItem('nova_orders', JSON.stringify(orders));
    } catch (e) {
      console.error('Failed to save orders', e);
    }
  }

  getOrders(): Order[] {
    return this.getStorage();
  }

  async getOrdersAsync(): Promise<Order[]> {
    if (!SUPABASE_CONFIGURED || !supabase) {
      return this.getOrders();
    }

    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items(product_id, name, unit_price, quantity, image, variant_summary)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Database error fetching orders: ${error.message}`);
    }

    return (data || []).map((o: any) => ({
      id: o.id,
      customerName: o.customer_name,
      customerEmail: o.customer_email,
      customerPhone: o.customer_phone,
      items: (o.order_items || []).map((item: any) => ({
        productId: item.product_id || 'prod-ref',
        name: item.name,
        price: Number(item.unit_price),
        quantity: item.quantity,
        image: item.image,
        variantSummary: item.variant_summary
      })),
      subtotal: Number(o.subtotal),
      shippingFee: Number(o.shipping_fee),
      discount: Number(o.discount),
      total: Number(o.total),
      status: o.status,
      createdAt: new Date(o.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      shippingAddress: o.shipping_address,
      paymentMethod: o.payment_method
    }));
  }

  getOrderById(id: string): Order | null {
    const orders = this.getStorage();
    return orders.find(o => o.id === id) || null;
  }

  getOrdersByCustomer(email: string): Order[] {
    const orders = this.getStorage();
    return orders.filter(o => o.customerEmail.toLowerCase() === email.toLowerCase());
  }

  createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'status'>): Order {
    const orders = this.getStorage();
    const newOrder: Order = {
      ...orderData,
      id: `NVA-${Math.floor(10000 + Math.random() * 90000)}`,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Confirmed'
    };
    const updated = [newOrder, ...orders];
    this.saveStorage(updated);
    return newOrder;
  }

  updateOrderStatus(id: string, status: Order['status']): Order | null {
    const orders = this.getStorage();
    let updatedOrder: Order | null = null;
    const updated = orders.map(o => {
      if (o.id === id) {
        updatedOrder = { ...o, status };
        return updatedOrder;
      }
      return o;
    });
    this.saveStorage(updated);
    return updatedOrder;
  }

  async updateOrderStatusAsync(id: string, status: Order['status']): Promise<void> {
    if (!SUPABASE_CONFIGURED || !supabase) {
      this.updateOrderStatus(id, status);
      return;
    }

    const { data, error } = await supabase.rpc('admin_update_order_status', {
      p_order_id: id,
      p_new_status: status
    });

    if (error || !data || !data.success) {
      throw new Error(error?.message || data?.error || 'Failed to update order status');
    }
  }
}

export const orderRepository = new OrderRepository();
