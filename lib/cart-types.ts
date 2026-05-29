export interface CartItem {
  productId: string;
  name: string;
  priceEuro: number;
  imageUrl: string;
  categoryId: string;
  quantity: number;
}

export interface CheckoutCustomer {
  name: string;
  email: string;
  phone: string;
}

export interface CheckoutItemPayload {
  productId: string;
  quantity: number;
}
