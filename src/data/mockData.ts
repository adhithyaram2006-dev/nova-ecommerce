import { Product, Order, Customer, Coupon, ProductReview } from '../types';

export const initialProducts: Product[] = [
  // ==========================================================================
  // 1. AUDIO (5 Products)
  // ==========================================================================
  {
    id: 'nova-air-pro',
    slug: 'nova-air-pro',
    brand: 'NOVA',
    name: 'Nova Air Pro',
    category: 'Audio',
    subcategory: 'Headphones',
    price: 7999,
    compareAtPrice: 9999,
    discountPercentage: 20,
    rating: 4.8,
    reviewCount: 328,
    description: 'Nova Air Pro delivers immersive wireless audio with adaptive active noise cancellation, 40-hour battery life and spatial audio. Crafted from anodized aluminum and breathable memory foam.',
    shortDescription: 'Immersive wireless headphones with adaptive ANC and 40h battery.',
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85'
    ],
    colors: [
      { name: 'Midnight Black', hex: '#111111' },
      { name: 'Arctic White', hex: '#F3F4F6' },
      { name: 'Titanium Silver', hex: '#9CA3AF' }
    ],
    variants: [
      { name: 'Color', options: [{ value: 'Midnight Black', inStock: true }, { value: 'Arctic White', inStock: true }, { value: 'Titanium Silver', inStock: false }] }
    ],
    stock: 42,
    sku: 'NVA-AUD-01',
    features: ['Adaptive Active Noise Cancellation', 'Spatial Audio Engine', '40-Hour Battery Life', 'Transparency Mode', 'Multi-Device Pairing'],
    specifications: [
      { label: 'Driver', value: '40mm Neodymium Planar' },
      { label: 'Connectivity', value: 'Bluetooth 5.3 Ultra-Low Latency' },
      { label: 'ANC', value: 'Adaptive Hybrid up to -45dB' },
      { label: 'Battery', value: 'Up to 40 hours continuous' }
    ],
    shippingInfo: 'Free standard delivery on orders over ₹2,999.',
    warranty: '1 Year Manufacturer Warranty with doorstep replacement.',
    tags: ['Headphones', 'ANC', 'Wireless', 'Audio', 'Best Seller'],
    isNew: false,
    isFeatured: true,
    isBestSeller: true,
    isOnSale: true,
    customization: {
      enabled: true,
      groups: [
        {
          id: 'finish-color',
          name: 'Anodized Finish',
          description: 'Select the aerospace-grade aluminum finish',
          type: 'color',
          required: true,
          displayOrder: 1,
          selectionMode: 'single',
          options: [
            { id: 'midnight-black', label: 'Midnight Black', value: 'Midnight Black', swatchColor: '#111111', priceAdjustment: 0, available: true, defaultSelected: true, skuCode: 'BLK', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85' },
            { id: 'arctic-white', label: 'Arctic White', value: 'Arctic White', swatchColor: '#F3F4F6', priceAdjustment: 500, available: true, skuCode: 'WHT', image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=85' },
            { id: 'titanium-silver', label: 'Titanium Silver', value: 'Titanium Silver', swatchColor: '#9CA3AF', priceAdjustment: 1200, available: true, skuCode: 'TIT', image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85' }
          ]
        },
        {
          id: 'acoustic-edition',
          name: 'Acoustic Architecture',
          description: 'Choose driver tuning and DAC stage',
          type: 'card',
          required: true,
          displayOrder: 2,
          selectionMode: 'single',
          options: [
            { id: 'standard-anc', label: 'Adaptive ANC Core', value: 'Adaptive ANC Core', description: '40mm Neodymium drivers with -45dB hybrid ANC', priceAdjustment: 0, available: true, defaultSelected: true, skuCode: 'ANC' },
            { id: 'planar-studio', label: 'Planar Reference DAC', value: 'Planar Reference DAC', description: 'Built-in 24-bit/192kHz lossless USB-C DAC & planar diaphragm', priceAdjustment: 2500, available: true, skuCode: 'PLN' }
          ]
        },
        {
          id: 'ear-cushion',
          name: 'Ear Cushion Material',
          type: 'button',
          required: true,
          displayOrder: 3,
          selectionMode: 'single',
          options: [
            { id: 'memory-protein', label: 'Breathable Protein Leather', value: 'Breathable Protein Leather', priceAdjustment: 0, available: true, defaultSelected: true, skuCode: 'PRL' },
            { id: 'cooling-gel', label: 'Acoustic Cooling Gel + Microsuede', value: 'Acoustic Cooling Gel + Microsuede', priceAdjustment: 900, available: true, skuCode: 'GEL' },
            { id: 'merino-wool', label: 'Lambskin & Merino Blend', value: 'Lambskin & Merino Blend', priceAdjustment: 1600, available: true, skuCode: 'MRN' }
          ]
        },
        {
          id: 'accessories-bundle',
          name: 'Studio Add-Ons',
          description: 'Optional cables and protection',
          type: 'checkbox',
          required: false,
          displayOrder: 4,
          selectionMode: 'multiple',
          options: [
            { id: 'balanced-cable', label: '4.4mm Pentaconn Balanced Silver Cable', value: '4.4mm Balanced Cable', priceAdjustment: 1299, available: true, skuCode: 'BAL' },
            { id: 'hard-case', label: 'Ballistic Nylon Travel Vault', value: 'Ballistic Travel Vault', priceAdjustment: 899, available: true, skuCode: 'VLT' },
            { id: 'nova-care', label: 'NovaCare+ 2-Year Accidental Protection', value: 'NovaCare+ 2Y', priceAdjustment: 1499, available: true, skuCode: 'NC2' }
          ]
        },
        {
          id: 'laser-engraving',
          name: 'Headband Laser Engraving',
          description: 'Optional precision monogram on the inner aluminum yoke (up to 18 chars)',
          type: 'text',
          required: false,
          displayOrder: 5,
          selectionMode: 'value',
          placeholder: 'e.g. STUDIO 01',
          maxLength: 18,
          priceAdjustment: 499,
          options: []
        }
      ],
      rules: [
        {
          id: 'planar-disables-protein-cushion',
          description: 'Planar Reference DAC requires acoustic microsuede or lambskin seal',
          conditions: [{ groupId: 'acoustic-edition', operator: 'equals', optionId: 'planar-studio' }],
          effects: [{ type: 'disable_option', targetGroupId: 'ear-cushion', targetOptionId: 'memory-protein', reason: 'Planar Reference DAC requires Cooling Gel or Lambskin ear cushions' }]
        },
        {
          id: 'titanium-planar-combo-discount',
          description: 'Pro Studio Bundle savings on Titanium + Planar Reference DAC',
          conditions: [
            { groupId: 'finish-color', operator: 'equals', optionId: 'titanium-silver' },
            { groupId: 'acoustic-edition', operator: 'equals', optionId: 'planar-studio' }
          ],
          effects: [{ type: 'price_modifier', priceAdjustment: -500, label: 'Titanium Planar Studio Bundle Credit' }]
        },
        {
          id: 'arctic-white-visual-rule',
          conditions: [{ groupId: 'finish-color', operator: 'equals', optionId: 'arctic-white' }],
          effects: [{ type: 'set_visual', visualKey: 'arctic-white' }]
        },
        {
          id: 'titanium-silver-visual-rule',
          conditions: [{ groupId: 'finish-color', operator: 'equals', optionId: 'titanium-silver' }],
          effects: [{ type: 'set_visual', visualKey: 'titanium-silver' }]
        }
      ]
    },
    visuals: {
      gallery: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85'
      ],
      viewer360: {
        frames: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1577174881658-0f30ed549adc?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1545127398-14699f92334b?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=1000&q=85'
        ],
        initialFrame: 0,
        autoRotate: false,
        rotationSpeed: 650
      },
      configurationVisuals: {
        'arctic-white': {
          key: 'arctic-white',
          label: 'Arctic White Edition',
          previewImage: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=85',
          gallery: [
            'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=85',
            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85',
            'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85'
          ]
        },
        'titanium-silver': {
          key: 'titanium-silver',
          label: 'Titanium Silver Edition',
          previewImage: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85',
          gallery: [
            'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=1000&q=85',
            'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=85',
            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85'
          ]
        }
      }
    }
  },
  {
    id: 'nova-buds-x',
    slug: 'nova-buds-x',
    brand: 'NOVA',
    name: 'Nova Buds X',
    category: 'Audio',
    subcategory: 'Earbuds',
    price: 3499,
    compareAtPrice: 4999,
    discountPercentage: 30,
    rating: 4.7,
    reviewCount: 512,
    description: 'Compact true wireless earbuds engineered with custom 11mm dynamic drivers, hybrid noise cancellation, and crystal-clear quad-mic call clarity.',
    shortDescription: 'High-fidelity true wireless earbuds with hybrid ANC.',
    images: [
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1000&q=85',
      'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=1000&q=85'
    ],
    colors: [{ name: 'Black', hex: '#111111' }, { name: 'White', hex: '#FFFFFF' }],
    variants: [{ name: 'Color', options: [{ value: 'Black', inStock: true }, { value: 'White', inStock: true }] }],
    stock: 4,
    sku: 'NVA-AUD-02',
    features: ['Hybrid ANC', 'Quad-Mic Call Tech', '32h Total Playtime', 'IP54 Dust & Water Resistant'],
    specifications: [
      { label: 'Driver', value: '11mm Custom Dynamic' },
      { label: 'Battery', value: '8h + 24h case' }
    ],
    shippingInfo: 'Free standard delivery.',
    warranty: '1 Year Warranty.',
    tags: ['Earbuds', 'Wireless', 'Audio'],
    isNew: false,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: true
  },
  {
    id: 'nova-studio-max',
    slug: 'nova-studio-max',
    brand: 'NOVA',
    name: 'Nova Studio Max',
    category: 'Audio',
    subcategory: 'Headphones',
    price: 12999,
    compareAtPrice: 15999,
    discountPercentage: 18,
    rating: 4.9,
    reviewCount: 184,
    description: 'Reference-grade over-ear studio monitors built for mixing, mastering, and uncompromising personal listening pleasure.',
    shortDescription: 'Reference-grade planar magnetic studio over-ear headphones.',
    images: ['https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Matte Black', hex: '#1B1B1B' }],
    variants: [{ name: 'Color', options: [{ value: 'Matte Black', inStock: true }] }],
    stock: 18,
    sku: 'NVA-AUD-03',
    features: ['Planar Magnetic Drivers', 'Ultra-Low Distortion', 'Genuine Leather Earcups'],
    specifications: [
      { label: 'Type', value: 'Closed-back over-ear' },
      { label: 'Frequency Response', value: '5Hz - 50,000Hz' },
      { label: 'Impedance', value: '32 Ohms' }
    ],
    shippingInfo: 'Free express shipping.',
    warranty: '2 Year Warranty.',
    tags: ['Studio', 'Audiophile', 'Headphones'],
    isNew: true,
    isFeatured: true,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-soundbar-s1',
    slug: 'nova-soundbar-s1',
    brand: 'NOVA',
    name: 'Nova SoundBar S1',
    category: 'Audio',
    subcategory: 'Speakers',
    price: 9999,
    compareAtPrice: 12999,
    discountPercentage: 23,
    rating: 4.6,
    reviewCount: 215,
    description: 'Cinema-grade Dolby Atmos spatial soundbar in an ultra-low-profile brushed aluminum enclosure.',
    shortDescription: 'Dolby Atmos spatial home theater soundbar.',
    images: ['https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Obsidian Gray', hex: '#27272A' }],
    variants: [{ name: 'Color', options: [{ value: 'Obsidian Gray', inStock: true }] }],
    stock: 15,
    sku: 'NVA-AUD-04',
    features: ['Dolby Atmos 5.1.2', 'HDMI eARC', 'AirPlay 2 & Bluetooth 5.3'],
    specifications: [
      { label: 'Output Power', value: '240W Peak RMS' },
      { label: 'Channels', value: '5.1.2 Spatial' }
    ],
    shippingInfo: 'Free express shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Soundbar', 'Speaker', 'Audio'],
    isNew: false,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-pulse-mini',
    slug: 'nova-pulse-mini',
    brand: 'NOVA',
    name: 'Nova Pulse Mini',
    category: 'Audio',
    subcategory: 'Speakers',
    price: 2999,
    compareAtPrice: 3999,
    discountPercentage: 25,
    rating: 4.5,
    reviewCount: 412,
    description: 'Pocket-sized 360-degree waterproof Bluetooth speaker with punchy passive bass radiator and 18-hour battery life.',
    shortDescription: '360-degree IP67 waterproof portable Bluetooth speaker.',
    images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Charcoal', hex: '#1F2937' }, { name: 'Stone', hex: '#D6D3D1' }],
    variants: [{ name: 'Color', options: [{ value: 'Charcoal', inStock: true }, { value: 'Stone', inStock: true }] }],
    stock: 30,
    sku: 'NVA-AUD-05',
    features: ['360° Acoustic Dispersion', 'IP67 Waterproof', '18-Hour Playtime'],
    specifications: [
      { label: 'Output', value: '20W Neodymium Driver' },
      { label: 'Ingress Protection', value: 'IP67' }
    ],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Speaker', 'Portable', 'Audio'],
    isNew: false,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: true
  },

  // ==========================================================================
  // 2. MOBILE (5 Products)
  // ==========================================================================
  {
    id: 'nova-x1-pro',
    slug: 'nova-x1-pro',
    brand: 'NOVA',
    name: 'Nova X1 Pro',
    category: 'Mobile',
    subcategory: 'Smartphones',
    price: 39999,
    compareAtPrice: 45999,
    discountPercentage: 13,
    rating: 4.8,
    reviewCount: 742,
    description: 'Flagship smartphone featuring a stunning 6.8-inch AMOLED 120Hz display, Snapdragon 8 Gen 3 processor, and a triple 50MP optical camera system.',
    shortDescription: 'Ultimate NOVA flagship smartphone with machined titanium rails.',
    images: ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Titanium Gray', hex: '#4B5563' }, { name: 'Ceramic White', hex: '#F9FAFB' }],
    variants: [{ name: 'Storage', options: [{ value: '256GB', inStock: true }, { value: '512GB', inStock: true }] }],
    stock: 15,
    sku: 'NVA-MOB-01',
    features: ['6.8" AMOLED 120Hz', 'Snapdragon 8 Gen 3', '50MP Triple Camera', '100W HyperCharge'],
    specifications: [
      { label: 'Display', value: '6.8 inch QHD+ AMOLED 120Hz' },
      { label: 'Processor', value: 'Snapdragon 8 Gen 3' },
      { label: 'Battery', value: '5000 mAh' }
    ],
    shippingInfo: 'Insured express delivery.',
    warranty: '1 Year Comprehensive Warranty.',
    tags: ['Smartphone', 'Flagship', 'Mobile', 'Best Seller'],
    isNew: true,
    isFeatured: true,
    isBestSeller: true,
    isOnSale: true,
    customization: {
      enabled: true,
      groups: [
        {
          id: 'chassis-finish',
          name: 'Titanium Rail Finish',
          type: 'color',
          required: true,
          displayOrder: 1,
          selectionMode: 'single',
          options: [
            { id: 'titanium-gray', label: 'Titanium Gray', value: 'Titanium Gray', swatchColor: '#4B5563', priceAdjustment: 0, available: true, defaultSelected: true, skuCode: 'TGR', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=85' },
            { id: 'ceramic-white', label: 'Ceramic White', value: 'Ceramic White', swatchColor: '#F9FAFB', priceAdjustment: 1500, available: true, skuCode: 'CWH', image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1000&q=85' }
          ]
        },
        {
          id: 'memory-storage',
          name: 'Memory & UFS 4.0 Storage',
          type: 'card',
          required: true,
          displayOrder: 2,
          selectionMode: 'single',
          options: [
            { id: '256gb-12gb', label: '256GB / 12GB LPDDR5X', value: '256GB / 12GB', description: 'High-speed UFS 4.0 flash storage for everyday flagship performance', priceAdjustment: 0, available: true, defaultSelected: true, skuCode: '256' },
            { id: '512gb-16gb', label: '512GB / 16GB LPDDR5X', value: '512GB / 16GB', description: 'Expanded 4K ProRes video buffer and creator multitasking memory', priceAdjustment: 6000, available: true, skuCode: '512' },
            { id: '1tb-16gb', label: '1TB / 16GB Creator Edition', value: '1TB / 16GB', description: 'Maximum UFS 4.0 capacity with external SSD direct-recording mode', priceAdjustment: 12000, available: true, skuCode: '1TB' }
          ]
        },
        {
          id: 'power-accessories',
          name: 'Charging & Protection',
          type: 'checkbox',
          required: false,
          displayOrder: 3,
          selectionMode: 'multiple',
          options: [
            { id: 'gan-100w', label: '100W GaN HyperCharge Brick', value: '100W GaN Charger', priceAdjustment: 2499, available: true, skuCode: 'GAN' },
            { id: 'aramid-case', label: '600D Aerospace Aramid MagCase', value: 'Aramid MagCase', priceAdjustment: 1799, available: true, skuCode: 'ARM' }
          ]
        }
      ],
      rules: [
        {
          id: '1tb-bundle-credit',
          description: 'Creator Edition includes ₹1,000 instant credit on Ceramic White finish',
          conditions: [
            { groupId: 'chassis-finish', operator: 'equals', optionId: 'ceramic-white' },
            { groupId: 'memory-storage', operator: 'equals', optionId: '1tb-16gb' }
          ],
          effects: [{ type: 'price_modifier', priceAdjustment: -1000, label: '1TB Ceramic Creator Bundle Credit' }]
        }
      ]
    },
    visuals: {
      gallery: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=1000&q=85'
      ],
      viewer360: {
        frames: [
          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1567581935884-3349723552ca?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1000&q=85'
        ],
        initialFrame: 0,
        autoRotate: false,
        rotationSpeed: 680
      }
    }
  },
  {
    id: 'nova-x1-lite',
    slug: 'nova-x1-lite',
    brand: 'NOVA',
    name: 'Nova X1 Lite',
    category: 'Mobile',
    subcategory: 'Smartphones',
    price: 24999,
    compareAtPrice: 28999,
    discountPercentage: 14,
    rating: 4.6,
    reviewCount: 389,
    description: 'Featherweight 5G smartphone with 120Hz OLED display, 50MP OIS primary camera, and all-day 5000mAh battery.',
    shortDescription: 'Slim 5G smartphone with 120Hz OLED and 50MP OIS camera.',
    images: ['https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Obsidian', hex: '#111111' }, { name: 'Sage', hex: '#6EE7B7' }],
    variants: [{ name: 'Storage', options: [{ value: '128GB', inStock: true }, { value: '256GB', inStock: true }] }],
    stock: 28,
    sku: 'NVA-MOB-02',
    features: ['6.5" 120Hz OLED', '50MP OIS Camera', '67W Fast Charge'],
    specifications: [
      { label: 'Display', value: '6.5" FHD+ 120Hz OLED' },
      { label: 'Weight', value: '172g' }
    ],
    shippingInfo: 'Free express delivery.',
    warranty: '1 Year Warranty.',
    tags: ['Smartphone', '5G', 'Mobile'],
    isNew: false,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: true
  },
  {
    id: 'nova-fold-air',
    slug: 'nova-fold-air',
    brand: 'NOVA',
    name: 'Nova Fold Air',
    category: 'Mobile',
    subcategory: 'Smartphones',
    price: 54999,
    compareAtPrice: 59999,
    discountPercentage: 8,
    rating: 4.9,
    reviewCount: 112,
    description: 'Ultra-thin foldable workstation engineered with a zero-gap titanium hinge and dual LTPO 120Hz displays.',
    shortDescription: 'Ultra-thin foldable smartphone with zero-gap titanium hinge.',
    images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Carbon Black', hex: '#18181B' }],
    variants: [{ name: 'Storage', options: [{ value: '512GB', inStock: true }] }],
    stock: 8,
    sku: 'NVA-MOB-03',
    features: ['7.8" Unfolded LTPO OLED', 'Zero-Gap Titanium Hinge', 'Stylus Support'],
    specifications: [
      { label: 'Unfolded Thickness', value: '5.1mm' },
      { label: 'RAM / Storage', value: '16GB / 512GB' }
    ],
    shippingInfo: 'Insured white-glove delivery.',
    warranty: '1 Year Warranty + Screen Protection.',
    tags: ['Foldable', 'Flagship', 'Mobile'],
    isNew: true,
    isFeatured: true,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-pad-pro',
    slug: 'nova-pad-pro',
    brand: 'NOVA',
    name: 'Nova Pad Pro 11"',
    category: 'Mobile',
    subcategory: 'Tablets',
    price: 32999,
    compareAtPrice: 37999,
    discountPercentage: 13,
    rating: 4.7,
    reviewCount: 204,
    description: '11-inch 2.8K 144Hz creative tablet in a 5.5mm CNC aluminum unibody with quad speakers and magnetic stylus support.',
    shortDescription: '11-inch 2.8K 144Hz unibody tablet for creators.',
    images: ['https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Space Gray', hex: '#374151' }, { name: 'Silver', hex: '#E5E7EB' }],
    variants: [{ name: 'Storage', options: [{ value: '256GB Wi-Fi', inStock: true }] }],
    stock: 20,
    sku: 'NVA-MOB-04',
    features: ['11" 2.8K 144Hz Display', 'Quad Spatial Speakers', 'Magnetic Pencil Attachment'],
    specifications: [
      { label: 'Thickness', value: '5.5mm' },
      { label: 'Battery', value: '8800 mAh' }
    ],
    shippingInfo: 'Free express shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Tablet', 'Mobile', 'Creator'],
    isNew: false,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-pencil-2',
    slug: 'nova-pencil-2',
    brand: 'NOVA',
    name: 'Nova Pencil 2',
    category: 'Mobile',
    subcategory: 'Accessories',
    price: 4999,
    compareAtPrice: 5999,
    discountPercentage: 17,
    rating: 4.6,
    reviewCount: 156,
    description: 'Low-latency magnetic stylus with 4,096 pressure levels, tilt recognition, and wireless magnetic charging.',
    shortDescription: '4096-level precision magnetic stylus for Nova Pad Pro.',
    images: ['https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Matte White', hex: '#F9FAFB' }],
    variants: [{ name: 'Edition', options: [{ value: 'Magnetic Wireless', inStock: true }] }],
    stock: 35,
    sku: 'NVA-MOB-05',
    features: ['2ms Ultra-Low Latency', '4096 Pressure Sensitivity', 'Magnetic Wireless Charge'],
    specifications: [
      { label: 'Weight', value: '18g' },
      { label: 'Battery', value: '12 hours continuous drawing' }
    ],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Stylus', 'Tablet', 'Mobile'],
    isNew: false,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },

  // ==========================================================================
  // 3. WEARABLES (5 Products)
  // ==========================================================================
  {
    id: 'nova-watch-s',
    slug: 'nova-watch-s',
    brand: 'NOVA',
    name: 'Nova Watch S',
    category: 'Wearables',
    subcategory: 'Smartwatches',
    price: 8999,
    compareAtPrice: 11999,
    discountPercentage: 25,
    rating: 4.6,
    reviewCount: 283,
    description: 'Sleek aluminum smartwatch with AMOLED display, comprehensive health tracking, ECG, and 7-day battery life.',
    shortDescription: 'Advanced health smartwatch with 7-day battery.',
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Matte Black', hex: '#111111' }, { name: 'Rose Gold', hex: '#F472B6' }],
    variants: [{ name: 'Color', options: [{ value: 'Matte Black', inStock: true }, { value: 'Rose Gold', inStock: true }] }],
    stock: 7,
    sku: 'NVA-WEA-01',
    features: ['AMOLED Always-On Display', 'ECG & SpO2 Monitoring', 'Built-in GPS', '7-Day Battery'],
    specifications: [
      { label: 'Display', value: '1.43" AMOLED (466x466)' },
      { label: 'Water Resistance', value: '5ATM' }
    ],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Smartwatch', 'Wearables', 'Fitness', 'Best Seller'],
    isNew: false,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: true
  },
  {
    id: 'nova-watch-pro',
    slug: 'nova-watch-pro',
    brand: 'NOVA',
    name: 'Nova Watch Pro',
    category: 'Wearables',
    subcategory: 'Smartwatches',
    price: 14999,
    compareAtPrice: 17999,
    discountPercentage: 16,
    rating: 4.8,
    reviewCount: 191,
    description: 'Rugged titanium aerospace casing, dual-frequency GPS, sapphire crystal OLED display, and professional sports coaching modes.',
    shortDescription: 'Rugged titanium sports smartwatch with sapphire crystal.',
    images: ['https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Titanium', hex: '#9CA3AF' }, { name: 'Obsidian', hex: '#18181B' }],
    variants: [{ name: 'Color', options: [{ value: 'Titanium', inStock: true }, { value: 'Obsidian', inStock: true }] }],
    stock: 14,
    sku: 'NVA-WEA-02',
    features: ['Titanium Body', 'Dual-Band GPS', 'Sapphire Crystal Glass', '10-Day Battery'],
    specifications: [
      { label: 'Casing', value: 'Aerospace Grade Titanium' },
      { label: 'Display', value: '1.43" Sapphire AMOLED' }
    ],
    shippingInfo: 'Free express shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Smartwatch', 'Pro', 'NOVA'],
    isNew: true,
    isFeatured: true,
    isBestSeller: false,
    isOnSale: true,
    customization: {
      enabled: true,
      groups: [
        {
          id: 'watch-case',
          name: 'Grade-5 Titanium Case',
          type: 'color',
          required: true,
          displayOrder: 1,
          selectionMode: 'single',
          options: [
            { id: 'raw-titanium', label: 'Natural Titanium', value: 'Titanium', swatchColor: '#9CA3AF', priceAdjustment: 0, available: true, defaultSelected: true, skuCode: 'TIT' },
            { id: 'dlc-obsidian', label: 'DLC Obsidian Black', value: 'Obsidian', swatchColor: '#18181B', priceAdjustment: 1200, available: true, skuCode: 'OBS' }
          ]
        },
        {
          id: 'strap-edition',
          name: 'Band Architecture',
          type: 'button',
          required: true,
          displayOrder: 2,
          selectionMode: 'single',
          options: [
            { id: 'alpine-loop', label: 'G-Hook Alpine Trail Loop', value: 'Alpine Trail Loop', priceAdjustment: 0, available: true, defaultSelected: true, skuCode: 'ALP' },
            { id: 'ocean-fluoro', label: 'Molded FKM Ocean Dive Band', value: 'Ocean Dive Band', priceAdjustment: 800, available: true, skuCode: 'OCN' },
            { id: 'titanium-link', label: 'Brushed Titanium Link Bracelet', value: 'Titanium Link Bracelet', priceAdjustment: 3500, available: true, skuCode: 'LNK' }
          ]
        }
      ]
    },
    visuals: {
      gallery: [
        'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1000&q=85'
      ],
      viewer360: {
        frames: [
          'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=85'
        ],
        initialFrame: 0,
        autoRotate: false,
        rotationSpeed: 650
      }
    }
  },
  {
    id: 'nova-band-fit',
    slug: 'nova-band-fit',
    brand: 'NOVA',
    name: 'Nova Band Fit',
    category: 'Wearables',
    subcategory: 'Fitness Trackers',
    price: 2499,
    compareAtPrice: 3499,
    discountPercentage: 29,
    rating: 4.5,
    reviewCount: 620,
    description: 'Ultralight 18g fitness band with continuous heart rate, sleep stage analytics, and 14-day battery endurance.',
    shortDescription: 'Ultralight 14-day battery fitness and sleep tracker.',
    images: ['https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Graphite', hex: '#1F2937' }],
    variants: [{ name: 'Strap', options: [{ value: 'Fluoroelastomer Black', inStock: true }] }],
    stock: 48,
    sku: 'NVA-WEA-03',
    features: ['14-Day Battery', '100+ Workout Modes', '5ATM Swimproof'],
    specifications: [
      { label: 'Weight', value: '18g' },
      { label: 'Battery', value: '14 Days Typical' }
    ],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Fitness', 'Wearables'],
    isNew: false,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: true
  },
  {
    id: 'nova-ring-one',
    slug: 'nova-ring-one',
    brand: 'NOVA',
    name: 'Nova Ring One',
    category: 'Wearables',
    subcategory: 'Smart Rings',
    price: 11999,
    compareAtPrice: 14999,
    discountPercentage: 20,
    rating: 4.7,
    reviewCount: 145,
    description: '2.6-gram screen-free titanium smart ring tracking HRV, sleep recovery, skin temperature variation, and daily readiness.',
    shortDescription: 'Screen-free titanium smart ring for sleep & recovery.',
    images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Brushed Titanium', hex: '#9CA3AF' }, { name: 'DLC Black', hex: '#111111' }],
    variants: [{ name: 'Size', options: [{ value: 'Size 9', inStock: true }, { value: 'Size 10', inStock: true }] }],
    stock: 19,
    sku: 'NVA-WEA-04',
    features: ['2.6g Titanium Shell', 'Sleep & HRV Recovery', '6-Day Battery', 'Zero Subscription'],
    specifications: [
      { label: 'Material', value: 'PVD Grade-5 Titanium' },
      { label: 'Water Resistance', value: '100m' }
    ],
    shippingInfo: 'Free express shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Smart Ring', 'Wearables'],
    isNew: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-strap-milanese',
    slug: 'nova-strap-milanese',
    brand: 'NOVA',
    name: 'Nova Titanium Milanese Loop',
    category: 'Wearables',
    subcategory: 'Straps',
    price: 1999,
    compareAtPrice: 2499,
    discountPercentage: 20,
    rating: 4.6,
    reviewCount: 98,
    description: 'Woven stainless steel and titanium magnetic mesh band compatible with Nova Watch S and Nova Watch Pro.',
    shortDescription: 'Magnetic woven metal strap for Nova Watch.',
    images: ['https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Silver', hex: '#D1D5DB' }, { name: 'Graphite', hex: '#27272A' }],
    variants: [{ name: 'Lug Width', options: [{ value: '22mm Universal', inStock: true }] }],
    stock: 40,
    sku: 'NVA-WEA-05',
    features: ['Stepless Magnetic Clasp', 'Breathable Woven Mesh', 'Quick-Release Pins'],
    specifications: [{ label: 'Material', value: '316L Stainless Mesh' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Strap', 'Wearables'],
    isNew: false,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },

  // ==========================================================================
  // 4. COMPUTING (5 Products)
  // ==========================================================================
  {
    id: 'nova-mechanical-75',
    slug: 'nova-mechanical-75',
    brand: 'NOVA',
    name: 'Nova Mechanical 75',
    category: 'Computing',
    subcategory: 'Keyboards',
    price: 6999,
    compareAtPrice: 8999,
    discountPercentage: 22,
    rating: 4.8,
    reviewCount: 267,
    description: 'Precision wireless mechanical keyboard featuring gasket mount structure, hot-swappable custom switches, and per-key backlighting.',
    shortDescription: 'Wireless gasket-mount mechanical keyboard.',
    images: ['https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Retro Gray', hex: '#9CA3AF' }, { name: 'Carbon', hex: '#1F2937' }],
    variants: [{ name: 'Switch', options: [{ value: 'Linear Red', inStock: true }, { value: 'Tactile Brown', inStock: true }] }],
    stock: 14,
    sku: 'NVA-COM-01',
    features: ['Gasket Mount Design', 'Hot-Swappable PCB', 'Tri-Mode Connectivity', '200h Battery'],
    specifications: [
      { label: 'Layout', value: '75% (84 keys)' },
      { label: 'Connectivity', value: '2.4GHz Wireless, Bluetooth 5.2, USB-C' }
    ],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Keyboard', 'Mechanical', 'Computing', 'Best Seller'],
    isNew: false,
    isFeatured: true,
    isBestSeller: true,
    isOnSale: true,
    customization: {
      enabled: true,
      groups: [
        {
          id: 'case-colorway',
          name: 'CNC Aluminum Case',
          type: 'color',
          required: true,
          displayOrder: 1,
          selectionMode: 'single',
          options: [
            { id: 'retro-gray', label: 'Retro Gray', value: 'Retro Gray', swatchColor: '#9CA3AF', priceAdjustment: 0, available: true, defaultSelected: true, skuCode: 'RGR' },
            { id: 'carbon-black', label: 'Carbon Black', value: 'Carbon Black', swatchColor: '#1F2937', priceAdjustment: 400, available: true, skuCode: 'CBN' }
          ]
        },
        {
          id: 'switch-architecture',
          name: 'Mechanical Switch Type',
          type: 'card',
          required: true,
          displayOrder: 2,
          selectionMode: 'single',
          options: [
            { id: 'linear-red', label: 'Nova Linear Red (45g)', value: 'Linear Red', description: 'Factory-lubed POM stem linear switches for smooth acoustics', priceAdjustment: 0, available: true, defaultSelected: true, skuCode: 'RED' },
            { id: 'tactile-brown', label: 'Nova Tactile Panda (55g)', value: 'Tactile Brown', description: 'Crisp D-bump tactile feedback with deep thock profile', priceAdjustment: 600, available: true, skuCode: 'TAC' },
            { id: 'magnetic-he', label: 'Hall-Effect Rapid Trigger', value: 'Hall-Effect Magnetic', description: '0.1mm–4.0mm adjustable actuation magnetic switches', priceAdjustment: 2200, available: true, skuCode: 'MAG' }
          ]
        },
        {
          id: 'plate-material',
          name: 'Acoustic Mounting Plate',
          type: 'dropdown',
          required: true,
          displayOrder: 3,
          selectionMode: 'single',
          options: [
            { id: 'polycarbonate', label: 'Frosted Polycarbonate (Flex)', value: 'Polycarbonate Plate', priceAdjustment: 0, available: true, defaultSelected: true, skuCode: 'PC' },
            { id: 'fr4-gold', label: 'FR4 Gold-Trimmed Fiberglass', value: 'FR4 Plate', priceAdjustment: 750, available: true, skuCode: 'FR4' },
            { id: 'brass-cnc', label: 'Sandblasted Solid Brass', value: 'Solid Brass Plate', priceAdjustment: 1800, available: true, skuCode: 'BRS' }
          ]
        },
        {
          id: 'desk-accessories',
          name: 'Custom Builder Upgrades',
          type: 'checkbox',
          required: false,
          displayOrder: 4,
          selectionMode: 'multiple',
          options: [
            { id: 'aviator-cable', label: 'Lemo-Style Coiled Aviator Cable', value: 'Coiled Aviator Cable', priceAdjustment: 1199, available: true, skuCode: 'CBL' },
            { id: 'walnut-rest', label: 'CNC American Walnut Wrist Rest', value: 'Walnut Wrist Rest', priceAdjustment: 1599, available: true, skuCode: 'RST' }
          ]
        }
      ],
      rules: [
        {
          id: 'hall-effect-disables-brass',
          description: 'Hall-Effect magnetic sensors require non-ferromagnetic Polycarbonate or FR4 plates',
          conditions: [{ groupId: 'switch-architecture', operator: 'equals', optionId: 'magnetic-he' }],
          effects: [{ type: 'disable_option', targetGroupId: 'plate-material', targetOptionId: 'brass-cnc', reason: 'Hall-Effect switches require non-ferromagnetic Polycarbonate or FR4 plates' }]
        }
      ]
    },
    visuals: {
      gallery: [
        'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=85',
        'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1000&q=85'
      ],
      viewer360: {
        frames: [
          'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1541140532154-b024d705b90a?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&w=1000&q=85',
          'https://images.unsplash.com/photo-1563191911-e65f8655ebf9?auto=format&fit=crop&w=1000&q=85'
        ],
        initialFrame: 0,
        autoRotate: false,
        rotationSpeed: 700
      }
    }
  },
  {
    id: 'nova-mouse-pro',
    slug: 'nova-mouse-pro',
    brand: 'NOVA',
    name: 'Nova Mouse Pro',
    category: 'Computing',
    subcategory: 'Mice',
    price: 3999,
    compareAtPrice: 4999,
    discountPercentage: 20,
    rating: 4.7,
    reviewCount: 312,
    description: 'Ergonomic sculpted wireless mouse with electromagnetic free-spin scroll wheel, 8000 DPI glass tracking, and silent tactile switches.',
    shortDescription: 'Ergonomic 8K DPI wireless mouse with magnetic scroll wheel.',
    images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Graphite', hex: '#27272A' }, { name: 'Stone White', hex: '#E5E7EB' }],
    variants: [{ name: 'Color', options: [{ value: 'Graphite', inStock: true }, { value: 'Stone White', inStock: true }] }],
    stock: 25,
    sku: 'NVA-COM-02',
    features: ['8000 DPI Track-on-Glass', 'MagSpeed Scroll Wheel', '70-Day Battery'],
    specifications: [
      { label: 'Sensor', value: '8000 DPI Optical' },
      { label: 'Weight', value: '128g' }
    ],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Mouse', 'Computing'],
    isNew: false,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: true
  },
  {
    id: 'nova-display-27',
    slug: 'nova-display-27',
    brand: 'NOVA',
    name: 'Nova Studio Display 27" 4K',
    category: 'Computing',
    subcategory: 'Monitors',
    price: 28999,
    compareAtPrice: 34999,
    discountPercentage: 17,
    rating: 4.8,
    reviewCount: 134,
    description: 'Factory-calibrated 27-inch 4K IPS Black monitor with 99% DCI-P3 color accuracy and single-cable 90W USB-C power delivery.',
    shortDescription: '27" 4K factory-calibrated creator monitor with 90W USB-C.',
    images: ['https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Anodized Silver', hex: '#D1D5DB' }],
    variants: [{ name: 'Stand', options: [{ value: 'Height-Adjustable Stand', inStock: true }] }],
    stock: 10,
    sku: 'NVA-COM-03',
    features: ['27" 4K UHD IPS Black', '99% DCI-P3 Delta E < 1.5', '90W USB-C Single Cable'],
    specifications: [
      { label: 'Resolution', value: '3840 x 2160 (4K UHD)' },
      { label: 'Ports', value: 'USB-C 90W, HDMI 2.1, DisplayPort 1.4, 4x USB-A' }
    ],
    shippingInfo: 'Free insured courier.',
    warranty: '3 Year Onsite Warranty.',
    tags: ['Monitor', '4K', 'Computing'],
    isNew: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-dock-pro',
    slug: 'nova-dock-pro',
    brand: 'NOVA',
    name: 'Nova Dock Pro',
    category: 'Computing',
    subcategory: 'Hubs',
    price: 7499,
    compareAtPrice: 9499,
    discountPercentage: 21,
    rating: 4.6,
    reviewCount: 127,
    description: '12-in-1 Thunderbolt 4 docking station with dual 4K display support, 2.5Gb Ethernet, SD 4.0 UHS-II reader, and 100W power delivery.',
    shortDescription: '12-in-1 Thunderbolt 4 desktop docking station with 100W PD.',
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Space Gray', hex: '#374151' }],
    variants: [{ name: 'Color', options: [{ value: 'Space Gray', inStock: true }] }],
    stock: 19,
    sku: 'NVA-COM-04',
    features: ['Dual 4K 60Hz / Single 8K', '100W Host Charging', '2.5GbE LAN + UHS-II SD Slot'],
    specifications: [{ label: 'Ports', value: '12 Total Thunderbolt & USB-C/A Ports' }],
    shippingInfo: 'Free express shipping.',
    warranty: '2 Year Warranty.',
    tags: ['Dock', 'Thunderbolt', 'Computing'],
    isNew: false,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-webcam-4k',
    slug: 'nova-webcam-4k',
    brand: 'NOVA',
    name: 'Nova Webcam 4K',
    category: 'Computing',
    subcategory: 'Webcams',
    price: 5999,
    compareAtPrice: 7499,
    discountPercentage: 20,
    rating: 4.5,
    reviewCount: 98,
    description: 'Ultra-HD 4K streaming webcam with Sony Starvis sensor, AI auto-framing, and advanced low-light HDR correction.',
    shortDescription: 'Ultra-HD 4K Sony Starvis AI-powered studio webcam.',
    images: ['https://images.unsplash.com/photo-1587826080692-f439cd0b70da?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Black', hex: '#111111' }],
    variants: [{ name: 'Color', options: [{ value: 'Black', inStock: true }] }],
    stock: 20,
    sku: 'NVA-COM-05',
    features: ['4K 30FPS / 1080P 60FPS', 'AI Auto-Framing', 'Dual Noise-Canceling Mics'],
    specifications: [{ label: 'Sensor', value: 'Sony 4K Starvis CMOS' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Webcam', 'Streaming', 'Computing'],
    isNew: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },

  // ==========================================================================
  // 5. ACCESSORIES (5 Products)
  // ==========================================================================
  {
    id: 'nova-usb-c-hub',
    slug: 'nova-usb-c-hub',
    brand: 'NOVA',
    name: 'Nova USB-C Hub 7-in-1',
    category: 'Accessories',
    subcategory: 'Adapters',
    price: 2499,
    compareAtPrice: 3299,
    discountPercentage: 24,
    rating: 4.5,
    reviewCount: 314,
    description: 'Compact 7-in-1 USB-C hub featuring 4K HDMI, USB-A ports, SD card readers, and 100W PD pass-through charging.',
    shortDescription: 'Compact 7-in-1 multi-port aluminum USB-C hub.',
    images: ['https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Space Gray', hex: '#374151' }],
    variants: [{ name: 'Color', options: [{ value: 'Space Gray', inStock: true }] }],
    stock: 50,
    sku: 'NVA-ACC-01',
    features: ['7-in-1 Ports', '4K HDMI 60Hz', '100W Power Delivery'],
    specifications: [{ label: 'Material', value: 'CNC Aluminum Alloy' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Hub', 'USB-C', 'Accessories'],
    isNew: false,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: true
  },
  {
    id: 'nova-100w-charger',
    slug: 'nova-100w-charger',
    brand: 'NOVA',
    name: 'Nova 100W GaN Charger',
    category: 'Accessories',
    subcategory: 'Chargers',
    price: 2999,
    compareAtPrice: 3999,
    discountPercentage: 25,
    rating: 4.7,
    reviewCount: 426,
    description: 'GaN III 100W 4-port wall charger capable of simultaneously fast-charging laptops, tablets, and phones.',
    shortDescription: 'High-speed 100W GaN 4-port charger.',
    images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Matte Charcoal', hex: '#1F2937' }],
    variants: [{ name: 'Color', options: [{ value: 'Matte Charcoal', inStock: true }] }],
    stock: 40,
    sku: 'NVA-ACC-02',
    features: ['GaN III Technology', '4 Simultaneous Ports', 'Foldable Plug'],
    specifications: [{ label: 'Total Output', value: '100W Max' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Charger', 'GaN', 'Best Seller'],
    isNew: false,
    isFeatured: false,
    isBestSeller: true,
    isOnSale: true
  },
  {
    id: 'nova-powerbank-20k',
    slug: 'nova-powerbank-20k',
    brand: 'NOVA',
    name: 'Nova PowerBank 20K',
    category: 'Accessories',
    subcategory: 'Power Banks',
    price: 3499,
    compareAtPrice: 4499,
    discountPercentage: 22,
    rating: 4.6,
    reviewCount: 518,
    description: '20,000mAh high-capacity power bank with 65W USB-C PD output for laptop and mobile fast charging.',
    shortDescription: '65W 20,000mAh laptop power bank.',
    images: ['https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Black', hex: '#111111' }],
    variants: [{ name: 'Color', options: [{ value: 'Black', inStock: true }] }],
    stock: 25,
    sku: 'NVA-ACC-03',
    features: ['20,000mAh Capacity', '65W Laptop Charging', 'LED Status Display'],
    specifications: [{ label: 'Capacity', value: '20,000 mAh / 74Wh' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['PowerBank', 'Accessories'],
    isNew: false,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-magsafe-stand',
    slug: 'nova-magsafe-stand',
    brand: 'NOVA',
    name: 'Nova MagSafe Stand',
    category: 'Accessories',
    subcategory: 'Stands',
    price: 1999,
    compareAtPrice: 2799,
    discountPercentage: 28,
    rating: 4.4,
    reviewCount: 182,
    description: 'Weighted aluminum 3-in-1 magnetic charging stand for phone, watch, and earbuds.',
    shortDescription: '3-in-1 aluminum magnetic charging stand.',
    images: ['https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Silver', hex: '#E5E7EB' }],
    variants: [{ name: 'Color', options: [{ value: 'Silver', inStock: true }] }],
    stock: 30,
    sku: 'NVA-ACC-04',
    features: ['Magnetic Alignment', 'Weighted Base', '15W Fast Wireless'],
    specifications: [{ label: 'Input', value: '9V/2A USB-C' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['MagSafe', 'Stand'],
    isNew: false,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-travel-case',
    slug: 'nova-travel-case',
    brand: 'NOVA',
    name: 'Nova Travel Case',
    category: 'Accessories',
    subcategory: 'Cases',
    price: 1299,
    compareAtPrice: 1699,
    discountPercentage: 23,
    rating: 4.5,
    reviewCount: 231,
    description: 'Water-resistant EVA molded organizer case for cables, chargers, power banks, SSDs, and adapters.',
    shortDescription: 'Molded water-resistant tech organizer case.',
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Charcoal', hex: '#1F2937' }],
    variants: [{ name: 'Color', options: [{ value: 'Charcoal', inStock: true }] }],
    stock: 55,
    sku: 'NVA-ACC-05',
    features: ['Water-Resistant Shell', 'Customizable Mesh Dividers', 'YKK Waterproof Zippers'],
    specifications: [{ label: 'Dimensions', value: '22 x 14 x 7 cm' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Case', 'Travel', 'Accessories'],
    isNew: false,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },

  // ==========================================================================
  // 6. SMART HOME (5 Products)
  // ==========================================================================
  {
    id: 'nova-home-hub',
    slug: 'nova-home-hub',
    brand: 'NOVA',
    name: 'Nova Home Hub',
    category: 'Smart Home',
    subcategory: 'Hubs',
    price: 4999,
    compareAtPrice: 6499,
    discountPercentage: 23,
    rating: 4.5,
    reviewCount: 142,
    description: 'Central smart home control display and 360-degree woven acoustic speaker with local Matter and Thread border router support.',
    shortDescription: 'Sculptural smart home acoustic speaker & Matter/Thread hub.',
    images: ['https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Charcoal Textile', hex: '#27272A' }],
    variants: [{ name: 'Color', options: [{ value: 'Charcoal Textile', inStock: true }] }],
    stock: 15,
    sku: 'NVA-HOM-01',
    features: ['Matter & Thread Border Router', '360° Acoustic Waveguide', 'Capacitive Glass Top Controls'],
    specifications: [{ label: 'Connectivity', value: 'Wi-Fi 6, Bluetooth 5.3, Zigbee, Thread' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Smart Home', 'Hub', 'NOVA'],
    isNew: false,
    isFeatured: true,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-smart-lamp',
    slug: 'nova-smart-lamp',
    brand: 'NOVA',
    name: 'Nova Smart Lamp',
    category: 'Smart Home',
    subcategory: 'Lighting',
    price: 2499,
    compareAtPrice: 3299,
    discountPercentage: 24,
    rating: 4.6,
    reviewCount: 281,
    description: 'Minimalist desk lamp with adjustable color temperature, circadian rhythm lighting, and wireless charging base.',
    shortDescription: 'Minimalist smart desk lamp with wireless charging base.',
    images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Matte White', hex: '#FFFFFF' }],
    variants: [{ name: 'Color', options: [{ value: 'Matte White', inStock: true }] }],
    stock: 22,
    sku: 'NVA-HOM-02',
    features: ['Circadian Lighting', 'Qi Wireless Base', 'Touch & App Control'],
    specifications: [{ label: 'Brightness', value: '800 Lumens Max (RA95 CRI)' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Smart Home', 'Lighting'],
    isNew: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-cam-360',
    slug: 'nova-cam-360',
    brand: 'NOVA',
    name: 'Nova Cam 360 2K',
    category: 'Smart Home',
    subcategory: 'Cameras',
    price: 3299,
    compareAtPrice: 4299,
    discountPercentage: 23,
    rating: 4.6,
    reviewCount: 194,
    description: '2K QHD indoor pan-tilt security camera with physical privacy shutter, starlight night vision, and local AI motion alerts.',
    shortDescription: '2K QHD pan-tilt security camera with physical privacy shield.',
    images: ['https://images.unsplash.com/photo-1557324232-b8917d3c3dcb?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'White', hex: '#F9FAFB' }],
    variants: [{ name: 'Storage', options: [{ value: 'Supports up to 512GB microSD', inStock: true }] }],
    stock: 30,
    sku: 'NVA-HOM-03',
    features: ['2K QHD Starlight Sensor', '360° Pan & Tilt', 'Physical Privacy Shutter'],
    specifications: [{ label: 'Resolution', value: '2560 x 1440 QHD' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Camera', 'Security', 'Smart Home'],
    isNew: false,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-plug-mini',
    slug: 'nova-plug-mini',
    brand: 'NOVA',
    name: 'Nova Smart Plug Mini (2-Pack)',
    category: 'Smart Home',
    subcategory: 'Plugs',
    price: 1599,
    compareAtPrice: 2199,
    discountPercentage: 27,
    rating: 4.5,
    reviewCount: 340,
    description: 'Matter-enabled Wi-Fi smart plugs with real-time energy consumption monitoring and voice assistant schedules.',
    shortDescription: '2-pack Matter smart plugs with energy monitoring.',
    images: ['https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'White', hex: '#FFFFFF' }],
    variants: [{ name: 'Pack', options: [{ value: '2-Pack', inStock: true }] }],
    stock: 60,
    sku: 'NVA-HOM-04',
    features: ['Real-Time kWh Meter', 'Matter Certified', 'Compact Non-Blocking Size'],
    specifications: [{ label: 'Max Load', value: '16A / 3680W' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Smart Plug', 'Smart Home'],
    isNew: false,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  },
  {
    id: 'nova-air-sensor',
    slug: 'nova-air-sensor',
    brand: 'NOVA',
    name: 'Nova Air Sensor',
    category: 'Smart Home',
    subcategory: 'Sensors',
    price: 3999,
    compareAtPrice: 4999,
    discountPercentage: 20,
    rating: 4.5,
    reviewCount: 86,
    description: 'Real-time indoor air quality monitor measuring PM2.5, CO2, VOC, temperature, and humidity with high-contrast E-Ink display.',
    shortDescription: 'Precision indoor air quality monitor with E-Ink display.',
    images: ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=1000&q=85'],
    colors: [{ name: 'Matte Gray', hex: '#6B7280' }],
    variants: [{ name: 'Color', options: [{ value: 'Matte Gray', inStock: true }] }],
    stock: 12,
    sku: 'NVA-HOM-05',
    features: ['Swiss NDIR CO2 & Laser PM2.5 Sensors', 'Glare-Free E-Ink Display', 'Matter Automation Triggers'],
    specifications: [{ label: 'Battery', value: 'Rechargeable Li-ion (6 months per charge)' }],
    shippingInfo: 'Free shipping.',
    warranty: '1 Year Warranty.',
    tags: ['Sensor', 'Air Quality', 'Smart Home'],
    isNew: true,
    isFeatured: false,
    isBestSeller: false,
    isOnSale: true
  }
];

export const initialReviews: ProductReview[] = [
  {
    id: 'rev-1',
    productId: 'nova-air-pro',
    userName: 'Aditya Ram',
    rating: 5,
    title: 'Incredible noise cancellation and build quality',
    comment: 'The adaptive ANC completely blocks out office chatter and flights. Battery easily lasts a full week of heavy work sessions.',
    date: '2 days ago',
    verifiedPurchase: true,
    helpfulCount: 24
  },
  {
    id: 'rev-2',
    productId: 'nova-air-pro',
    userName: 'Priya Sharma',
    rating: 5,
    title: 'Best headphones I have owned',
    comment: 'Super comfortable memory foam cushions and balanced spatial soundstage.',
    date: '1 week ago',
    verifiedPurchase: true,
    helpfulCount: 15
  },
  {
    id: 'rev-3',
    productId: 'nova-x1-pro',
    userName: 'Rahul Kumar',
    rating: 5,
    title: 'Blazing fast 120Hz display and cameras',
    comment: 'The titanium finish feels ultra-premium and the 100W charging tops up the battery in under 25 minutes.',
    date: '2 weeks ago',
    verifiedPurchase: true,
    helpfulCount: 19
  }
];

export const initialCustomers: Customer[] = [
  { id: 'c-1', name: 'Aditya Ram', email: 'aditya@example.com', phone: '+91 98765 43210', ordersCount: 3, totalSpent: 18497, lastOrderDate: '25 Nov 2026', status: 'Active' },
  { id: 'c-2', name: 'Priya Sharma', email: 'priya@example.com', phone: '+91 98765 43211', ordersCount: 2, totalSpent: 12498, lastOrderDate: '21 Nov 2026', status: 'Active' },
  { id: 'c-3', name: 'Rahul Kumar', email: 'rahul@example.com', phone: '+91 98765 43212', ordersCount: 5, totalSpent: 41200, lastOrderDate: '19 Nov 2026', status: 'Active' },
  { id: 'c-4', name: 'Sneha Iyer', email: 'sneha@example.com', phone: '+91 98765 43213', ordersCount: 1, totalSpent: 3499, lastOrderDate: '14 Nov 2026', status: 'Active' },
  { id: 'c-5', name: 'Arjun Menon', email: 'arjun@example.com', phone: '+91 98765 43214', ordersCount: 4, totalSpent: 29996, lastOrderDate: '10 Nov 2026', status: 'Inactive' }
];

export const initialOrders: Order[] = [
  {
    id: 'NVA-10482',
    customerName: 'Aditya Ram',
    customerEmail: 'aditya@example.com',
    customerPhone: '+91 98765 43210',
    items: [
      { productId: 'nova-air-pro', name: 'Nova Air Pro', price: 7999, quantity: 1, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', variantSummary: 'Midnight Black' },
      { productId: 'nova-100w-charger', name: 'Nova 100W GaN Charger', price: 2999, quantity: 1, image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80', variantSummary: 'Matte Charcoal' }
    ],
    subtotal: 10998,
    shippingFee: 0,
    discount: 500,
    total: 10498,
    status: 'Shipped',
    createdAt: '25 Nov 2026',
    estimatedDelivery: '28 November 2026',
    shippingAddress: {
      id: 'addr-1',
      title: 'HOME',
      firstName: 'Aditya',
      lastName: 'Ram',
      addressLine1: '123 Example Street',
      city: 'Pondicherry',
      state: 'Tamil Nadu',
      pincode: '605001',
      phone: '+91 98765 43210'
    },
    paymentMethod: 'UPI'
  },
  {
    id: 'NVA-10481',
    customerName: 'Priya Sharma',
    customerEmail: 'priya@example.com',
    customerPhone: '+91 98765 43211',
    items: [
      { productId: 'nova-watch-s', name: 'Nova Watch S', price: 8999, quantity: 1, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', variantSummary: 'Matte Black' }
    ],
    subtotal: 8999,
    shippingFee: 0,
    discount: 0,
    total: 8999,
    status: 'Processing',
    createdAt: '24 Nov 2026',
    estimatedDelivery: '29 November 2026',
    shippingAddress: {
      id: 'addr-2',
      title: 'WORK',
      firstName: 'Priya',
      lastName: 'Sharma',
      addressLine1: '45 Tech Park',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560001',
      phone: '+91 98765 43211'
    },
    paymentMethod: 'Credit / Debit Card'
  },
  {
    id: 'NVA-10480',
    customerName: 'Rahul Kumar',
    customerEmail: 'rahul@example.com',
    customerPhone: '+91 98765 43212',
    items: [
      { productId: 'nova-mechanical-75', name: 'Nova Mechanical 75', price: 6999, quantity: 1, image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80', variantSummary: 'Retro Gray' }
    ],
    subtotal: 6999,
    shippingFee: 0,
    discount: 0,
    total: 6999,
    status: 'Delivered',
    createdAt: '20 Nov 2026',
    estimatedDelivery: '23 November 2026',
    shippingAddress: {
      id: 'addr-3',
      title: 'HOME',
      firstName: 'Rahul',
      lastName: 'Kumar',
      addressLine1: '12 Park Avenue',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      phone: '+91 98765 43212'
    },
    paymentMethod: 'Net Banking'
  }
];

export const initialCoupons: Coupon[] = [
  { code: 'NOVA500', discountType: 'fixed', value: 500, minOrderAmount: 3000, expiryDate: '30 Nov 2026', usageLimit: 500, usedCount: 142, active: true },
  { code: 'WELCOME10', discountType: 'percentage', value: 10, minOrderAmount: 2000, expiryDate: '31 Dec 2026', usageLimit: 1000, usedCount: 380, active: true },
  { code: 'NEWUSER15', discountType: 'percentage', value: 15, minOrderAmount: 1500, expiryDate: '31 Dec 2026', usageLimit: 200, usedCount: 89, active: true },
  { code: 'FREESHIP', discountType: 'fixed', value: 199, minOrderAmount: 2999, expiryDate: '31 Dec 2026', usageLimit: 9999, usedCount: 1250, active: true }
];
