export interface User {
  id: number;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  is_prime: number | boolean;
  prime_plan: 'none' | 'monthly' | 'annual';
  wallet_balance: number;
  default_city: string;
  default_zip: string;
}

export interface Address {
  id: number;
  user_id: number;
  label: string;
  full_name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  is_locker: number | boolean;
  is_default: number | boolean;
}

export interface ProductVariant {
  name: string;
  options: string[];
}

export interface Product {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  brand: string;
  category: string;
  subcategory: string;
  price: number;
  original_price: number;
  discount_percent: number;
  rating: number;
  review_count: number;
  stock: number;
  is_prime: boolean;
  is_best_seller: boolean;
  is_arm_choice: boolean;
  is_deal: boolean;
  deal_claimed: number;
  subscribe_save_eligible: boolean;
  seller_name: string;
  fulfilled_by_arm: boolean;
  image: string;
  images: string[];
  variants: ProductVariant[];
  specs: Record<string, string>;
  highlights: string[];
  description: string;
  sold_count: number;
}

export interface ProductOffer {
  id: number;
  product_id: number;
  seller_name: string;
  seller_rating: number;
  price: number;
  shipping_fee: number;
  is_prime: number;
  fulfilled_by_arm: number;
  condition_label: string;
}

export interface Review {
  id: number;
  product_id: number;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  verified_purchase: number;
  helpful_count: number;
  variant_label: string;
  created_at: string;
}

export interface Answer {
  id: number;
  question_id: number;
  author_name: string;
  is_seller: number;
  answer: string;
  created_at: string;
}

export interface Question {
  id: number;
  product_id: number;
  author_name: string;
  question: string;
  votes: number;
  created_at: string;
  answers: Answer[];
}

export interface CartItem {
  id: number;
  product_id: number;
  slug: string;
  title: string;
  brand: string;
  image: string;
  stock: number;
  is_prime: boolean;
  subscribe_save_eligible: boolean;
  base_price: number;
  effective_unit_price: number;
  original_price: number;
  quantity: number;
  selected: boolean;
  saved_for_later: boolean;
  is_subscription: boolean;
  subscription_interval: string;
  selected_variant: string;
  seller_name: string;
}

export interface CartSummary {
  totalCartQuantity: number;
  selectedItemCount: number;
  subtotal: number;
  subscriptionSavings: number;
  shippingFee: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
}

export interface CartState {
  activeItems: CartItem[];
  savedItems: CartItem[];
  summary: CartSummary;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  title: string;
  image: string;
  brand: string;
  price: number;
  quantity: number;
  selected_variant: string;
  is_subscription: number;
  subscription_interval: string;
  seller_name: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  status: 'Ordered' | 'Confirmed' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Returned';
  subtotal: number;
  shipping_fee: number;
  tax: number;
  discount_amount: number;
  wallet_used: number;
  total: number;
  coupon_code: string | null;
  delivery_speed: string;
  shipping_address: {
    label?: string;
    full_name: string;
    phone?: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country?: string;
  };
  payment_method: string;
  tracking_number: string;
  estimated_delivery: string;
  return_reason?: string | null;
  created_at: string;
  customer_name?: string;
  customer_email?: string;
  items: OrderItem[];
}

export interface Wishlist {
  id: number;
  name: string;
  privacy: 'private' | 'public';
  is_default: boolean;
  items: {
    id: number;
    slug: string;
    title: string;
    brand: string;
    price: number;
    original_price: number;
    rating: number;
    review_count: number;
    image: string;
    is_prime: number;
    stock: number;
    added_at: string;
  }[];
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'AED' | 'PKR' | 'INR';
