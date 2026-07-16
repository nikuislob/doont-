export type Product = {
  id: number
  name: string
  category: string
  price: number
  mrp: number
  rating: number
  reviews: number
  sold: string
  image: string
  description: string
}

/** Top-selling Meesho-style catalog items (demo data). */
export const products: Product[] = [
  {
    id: 1,
    name: 'Floral Printed Rayon Women Kurti',
    category: 'Women Ethnic',
    price: 299,
    mrp: 999,
    rating: 4.2,
    reviews: 48210,
    sold: '2.1L+',
    image:
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80',
    description:
      'Soft rayon kurti with all-over floral print. Comfortable daily wear with three-quarter sleeves.',
  },
  {
    id: 2,
    name: 'Soft Silk Banarasi Style Saree',
    category: 'Women Ethnic',
    price: 549,
    mrp: 2499,
    rating: 4.1,
    reviews: 31200,
    sold: '1.4L+',
    image:
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
    description:
      'Lightweight silk-blend saree with woven border and unstitched blouse piece. Festive ready.',
  },
  {
    id: 3,
    name: 'Cotton Regular Fit Men T-Shirt',
    category: 'Men',
    price: 199,
    mrp: 699,
    rating: 4.0,
    reviews: 89120,
    sold: '3.5L+',
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80',
    description:
      '100% cotton tee with breathable fabric. Ideal for everyday casual wear.',
  },
  {
    id: 4,
    name: 'Oxidised Silver Earrings Set',
    category: 'Jewellery',
    price: 149,
    mrp: 599,
    rating: 4.3,
    reviews: 65400,
    sold: '2.8L+',
    image:
      'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80',
    description:
      'Traditional oxidised earrings with intricate detailing. Lightweight and skin-friendly.',
  },
  {
    id: 5,
    name: 'Women Stylish Shoulder Handbag',
    category: 'Bags',
    price: 399,
    mrp: 1299,
    rating: 4.1,
    reviews: 22100,
    sold: '98K+',
    image:
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80',
    description:
      'Spacious synthetic leather handbag with multiple compartments and adjustable strap.',
  },
  {
    id: 6,
    name: 'Cotton Double Bedsheet with 2 Pillows',
    category: 'Home',
    price: 449,
    mrp: 1599,
    rating: 4.0,
    reviews: 41200,
    sold: '1.9L+',
    image:
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80',
    description:
      'Soft cotton bedsheet set with matching pillow covers. Fade-resistant print.',
  },
  {
    id: 7,
    name: 'Airtight Kitchen Storage Containers (6 pcs)',
    category: 'Kitchen',
    price: 329,
    mrp: 999,
    rating: 4.2,
    reviews: 27800,
    sold: '1.2L+',
    image:
      'https://images.unsplash.com/photo-1584990347449-a2d4c2f1fce1?auto=format&fit=crop&w=600&q=80',
    description:
      'BPA-free airtight jars for pulses, spices, and snacks. Stackable design.',
  },
  {
    id: 8,
    name: 'Shockproof Mobile Back Cover',
    category: 'Electronics',
    price: 129,
    mrp: 499,
    rating: 4.1,
    reviews: 95600,
    sold: '4.2L+',
    image:
      'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?auto=format&fit=crop&w=600&q=80',
    description:
      'Flexible TPU case with raised edges. Protects camera and screen from drops.',
  },
  {
    id: 9,
    name: 'Women Comfortable Flat Sandals',
    category: 'Footwear',
    price: 279,
    mrp: 899,
    rating: 3.9,
    reviews: 33400,
    sold: '1.5L+',
    image:
      'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=600&q=80',
    description:
      'Cushioned sole flats for all-day wear. Anti-slip outsole and soft straps.',
  },
  {
    id: 10,
    name: 'Analog Wrist Watch for Men',
    category: 'Watches',
    price: 349,
    mrp: 1499,
    rating: 4.0,
    reviews: 18900,
    sold: '76K+',
    image:
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=80',
    description:
      'Classic analog dial with stainless steel strap. Water-resistant everyday watch.',
  },
  {
    id: 11,
    name: 'Men Formal Slim Fit Shirt',
    category: 'Men',
    price: 399,
    mrp: 1299,
    rating: 4.1,
    reviews: 24500,
    sold: '1.1L+',
    image:
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
    description:
      'Wrinkle-resistant formal shirt with full sleeves. Office and occasion ready.',
  },
  {
    id: 12,
    name: 'Women Kurti Palazzo Set',
    category: 'Women Ethnic',
    price: 499,
    mrp: 1799,
    rating: 4.2,
    reviews: 36700,
    sold: '1.6L+',
    image:
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80',
    description:
      'Matching kurti and palazzo set in breathable fabric. Festive and casual looks.',
  },
  {
    id: 13,
    name: 'Women Hair Accessories Combo Pack',
    category: 'Beauty',
    price: 99,
    mrp: 399,
    rating: 4.0,
    reviews: 51200,
    sold: '2.4L+',
    image:
      'https://images.unsplash.com/photo-1522338140262-f46f5913618a?auto=format&fit=crop&w=600&q=80',
    description:
      'Clips, bands, and pins multipack. Strong hold without hair damage.',
  },
  {
    id: 14,
    name: 'Printed Cushion Covers Set of 5',
    category: 'Home',
    price: 249,
    mrp: 799,
    rating: 4.1,
    reviews: 19800,
    sold: '87K+',
    image:
      'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=600&q=80',
    description:
      'Soft poly-cotton cushion covers with hidden zip. Easy to wash and refresh.',
  },
  {
    id: 15,
    name: 'Boys Casual Cotton Shorts',
    category: 'Kids',
    price: 179,
    mrp: 599,
    rating: 4.2,
    reviews: 15600,
    sold: '72K+',
    image:
      'https://images.unsplash.com/photo-1519238263530-99a1018309c1?auto=format&fit=crop&w=600&q=80',
    description:
      'Soft cotton shorts with elastic waist. Play-friendly and easy care.',
  },
  {
    id: 16,
    name: 'Women Western Casual Top',
    category: 'Women Western',
    price: 259,
    mrp: 899,
    rating: 4.0,
    reviews: 42300,
    sold: '1.8L+',
    image:
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80',
    description:
      'Trendy western top with comfortable fit. Pair with jeans or skirts.',
  },
  {
    id: 17,
    name: 'Stainless Steel Water Bottle 1L',
    category: 'Kitchen',
    price: 219,
    mrp: 699,
    rating: 4.3,
    reviews: 28900,
    sold: '1.3L+',
    image:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80',
    description:
      'Leak-proof steel bottle keeps drinks cool. Ideal for office, gym, and travel.',
  },
  {
    id: 18,
    name: 'Traditional Payal Anklet Pair',
    category: 'Jewellery',
    price: 129,
    mrp: 499,
    rating: 4.2,
    reviews: 38100,
    sold: '1.7L+',
    image:
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80',
    description:
      'Elegant silver-tone anklets with soft ghungroo sound. Adjustable fit.',
  },
  {
    id: 19,
    name: 'Men Active Track Pants',
    category: 'Men',
    price: 349,
    mrp: 1199,
    rating: 4.1,
    reviews: 21400,
    sold: '95K+',
    image:
      'https://images.unsplash.com/photo-1552902865-b72c031ac5ea?auto=format&fit=crop&w=600&q=80',
    description:
      'Stretch track pants with drawstring waist. Perfect for workouts and lounging.',
  },
  {
    id: 20,
    name: 'Professional Makeup Brush Set (12 pcs)',
    category: 'Beauty',
    price: 299,
    mrp: 999,
    rating: 4.2,
    reviews: 26700,
    sold: '1.0L+',
    image:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80',
    description:
      'Soft synthetic bristle brushes for face and eyes. Includes travel pouch.',
  },
]

export function getProduct(id: number): Product | undefined {
  return products.find((p) => p.id === id)
}

export function discountPercent(price: number, mrp: number): number {
  return Math.round(((mrp - price) / mrp) * 100)
}
