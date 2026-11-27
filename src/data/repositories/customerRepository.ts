import { Customer } from '../../types';
import { initialCustomers } from '../mockData';
import { supabase, SUPABASE_CONFIGURED } from '../../lib/supabase';

class CustomerRepository {
  private getStorage(): Customer[] {
    try {
      const saved = localStorage.getItem('nova_customers');
      return saved ? JSON.parse(saved) : initialCustomers;
    } catch {
      return initialCustomers;
    }
  }

  getCustomers(): Customer[] {
    return this.getStorage();
  }

  async getProfileAsync(userId: string) {
    if (!SUPABASE_CONFIGURED || !supabase) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      throw new Error(`Failed to load profile: ${error.message}`);
    }
    return data;
  }

  async updateProfileAsync(userId: string, updates: { full_name?: string; phone?: string }) {
    if (!SUPABASE_CONFIGURED || !supabase) return;

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId);

    if (error) {
      throw new Error(`Failed to update profile: ${error.message}`);
    }
  }
}

export const customerRepository = new CustomerRepository();
