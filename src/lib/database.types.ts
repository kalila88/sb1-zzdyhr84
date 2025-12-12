export interface Database {
  public: {
    Tables: {
      products: {
        Row: {
          id: string;
          name: string;
          cost: number;
          retail_price: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          cost: number;
          retail_price: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          cost?: number;
          retail_price?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      sales: {
        Row: {
          id: string;
          product_id: string;
          quantity: number;
          sale_date: string;
          traffic_source_id: string | null;
          buyer_name: string | null;
          no_resi: string | null;
          payment_method_id: string | null;
          shop_name_id: string | null;
          order_status_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          quantity: number;
          sale_date: string;
          traffic_source_id?: string | null;
          buyer_name?: string | null;
          no_resi?: string | null;
          payment_method_id?: string | null;
          shop_name_id?: string | null;
          order_status_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          quantity?: number;
          sale_date?: string;
          traffic_source_id?: string | null;
          buyer_name?: string | null;
          no_resi?: string | null;
          payment_method_id?: string | null;
          shop_name_id?: string | null;
          order_status_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      traffic_sources: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
      payment_methods: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
      shop_names: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
      returns: {
        Row: {
          id: string;
          sale_id: string;
          quantity: number;
          reason: string;
          status: string;
          return_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          sale_id: string;
          quantity: number;
          reason: string;
          status?: string;
          return_date: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          sale_id?: string;
          quantity?: number;
          reason?: string;
          status?: string;
          return_date?: string;
          created_at?: string;
        };
      };
      order_statuses: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
      expenses: {
        Row: {
          id: string;
          description: string;
          amount: number;
          expense_date: string;
          category: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          description: string;
          amount: number;
          expense_date?: string;
          category: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          description?: string;
          amount?: number;
          expense_date?: string;
          category?: string;
          notes?: string | null;
          created_at?: string;
        };
      };
      admin_users: {
        Row: {
          id: string;
          user_id: string;
          email: string;
          name: string;
          role: string;
          status: string;
          is_active: boolean;
          approved_by: string | null;
          approved_at: string | null;
          created_at: string;
          created_by: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          email: string;
          name: string;
          role?: string;
          status?: string;
          is_active?: boolean;
          approved_by?: string | null;
          approved_at?: string | null;
          created_at?: string;
          created_by?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          email?: string;
          name?: string;
          role?: string;
          status?: string;
          is_active?: boolean;
          approved_by?: string | null;
          approved_at?: string | null;
          created_at?: string;
          created_by?: string | null;
        };
      };
    };
  };
}

export type Product = Database['public']['Tables']['products']['Row'];
export type Sale = Database['public']['Tables']['sales']['Row'];
export type TrafficSource = Database['public']['Tables']['traffic_sources']['Row'];
export type PaymentMethod = Database['public']['Tables']['payment_methods']['Row'];
export type ShopName = Database['public']['Tables']['shop_names']['Row'];
export type Return = Database['public']['Tables']['returns']['Row'];
export type OrderStatus = Database['public']['Tables']['order_statuses']['Row'];
export type Expense = Database['public']['Tables']['expenses']['Row'];
export type AdminUser = Database['public']['Tables']['admin_users']['Row'];

export type SaleWithProduct = Sale & {
  products: Product;
  traffic_sources: TrafficSource | null;
  payment_methods: PaymentMethod | null;
  shop_names: ShopName | null;
  order_statuses: OrderStatus | null;
};

export type ReturnWithSale = Return & {
  sales: SaleWithProduct;
};
