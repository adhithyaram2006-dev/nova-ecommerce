import { Address } from '../../types';
import { supabase, SUPABASE_CONFIGURED } from '../../lib/supabase';

class AddressRepository {
  async getAddresses(userId: string): Promise<Address[]> {
    if (!SUPABASE_CONFIGURED || !supabase) {
      return [];
    }

    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to load addresses: ${error.message}`);
    }

    return (data || []).map((a: any) => ({
      id: a.id,
      title: a.title,
      firstName: a.first_name,
      lastName: a.last_name,
      addressLine1: a.address_line_1,
      addressLine2: a.address_line_2,
      city: a.city,
      state: a.state,
      pincode: a.pincode,
      phone: a.phone,
      isDefault: a.is_default
    }));
  }

  async createAddress(userId: string, addressData: Omit<Address, 'id'>): Promise<Address> {
    if (!SUPABASE_CONFIGURED || !supabase) {
      throw new Error('Supabase not configured for address creation');
    }

    const id = `addr-${Date.now()}`;
    const row = {
      id,
      user_id: userId,
      title: addressData.title,
      first_name: addressData.firstName,
      last_name: addressData.lastName,
      address_line_1: addressData.addressLine1,
      address_line_2: addressData.addressLine2,
      city: addressData.city,
      state: addressData.state,
      pincode: addressData.pincode,
      phone: addressData.phone,
      is_default: addressData.isDefault || false
    };

    const { error } = await supabase.from('addresses').insert(row);
    if (error) {
      throw new Error(`Failed to create address: ${error.message}`);
    }

    return { id, ...addressData };
  }

  async deleteAddress(userId: string, addressId: string): Promise<void> {
    if (!SUPABASE_CONFIGURED || !supabase) return;

    const { error } = await supabase
      .from('addresses')
      .delete()
      .eq('id', addressId)
      .eq('user_id', userId);

    if (error) {
      throw new Error(`Failed to delete address: ${error.message}`);
    }
  }
}

export const addressRepository = new AddressRepository();
