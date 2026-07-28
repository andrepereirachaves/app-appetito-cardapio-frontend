import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

// Initial server-side state initialized from defaults
let storeSettings = {
  id: 'store-andorinha',
  name: 'Andorinha Food',
  tagline: 'Especialista em Churrasco & Burgers Gourmet',
  cnpj: '12.345.678/0001-90',
  phone: '(11) 98765-4321',
  address: 'Av. Paulista, 1000 - Bela Vista',
  cityState: 'São Paulo - SP',
  isOpen: true,
  openingHours: 'Aberto das 11:30 às 23:30',
  minOrderValue: 15.0,
  defaultDeliveryFee: 7.0,
  primaryColor: '#b40303',
  secondaryColor: '#ffc72e',
  accentColor: '#202020',
  backgroundColor: '#fff8f6',
  logoUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=150&auto=format&fit=crop&q=80',
  coverBannerUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80',
  headerHtmlImageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&auto=format&fit=crop&q=80',
  footerHtmlImageUrl: '',
  backendApiUrl: 'https://github.com/anpecha/app-appetito-cardapio-backend',
  iFoodIntegrationEnabled: true,
  whatsAppNotificationsEnabled: true,
  printerAutoPrint: true,
};

let categories = [
  { id: 'cat-destaques', name: 'Destaques da Semana', iconName: 'Star', order: 1 },
  { id: 'cat-burgers', name: 'Hambúrgueres', iconName: 'Beef', order: 2 },
  { id: 'cat-churrasco', name: 'Churrasco', iconName: 'Flame', order: 3 },
  { id: 'cat-pizzas', name: 'Pizzas', iconName: 'Pizza', order: 4 },
  { id: 'cat-porcoes', name: 'Acompanhamentos', iconName: 'UtensilsCrossed', order: 5 },
  { id: 'cat-bebidas', name: 'Bebidas Geladas', iconName: 'GlassWater', order: 6 },
  { id: 'cat-sobremesas', name: 'Sobremesas & Açaí', iconName: 'IceCream', order: 7 },
];

let products = [
  {
    id: 'prod-andorinha-burger',
    categoryId: 'cat-burgers',
    name: 'Andorinha Burger Especial',
    description: '180g de carne angus suculenta, queijo prato derretido, bacon crocante, alface, tomate e molho da casa no pão brioche.',
    price: 39.00,
    originalPrice: 45.00,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80',
    badge: 'Mais Vendido',
    isAvailable: true,
    optionGroups: [
      {
        id: 'opt-ponto-carne',
        title: 'Ponto da Carne',
        description: 'Como você prefere sua carne grelhada?',
        required: true,
        type: 'radio',
        options: [
          { id: 'ponto-1', name: 'Mal Passada', price: 0 },
          { id: 'ponto-2', name: 'Ao Ponto (Recomendado)', price: 0 },
          { id: 'ponto-3', name: 'Bem Passada', price: 0 },
        ],
      },
      {
        id: 'opt-adicionais',
        title: 'Adicionais',
        description: 'Deixe o seu burger ainda melhor.',
        required: false,
        type: 'checkbox',
        options: [
          { id: 'add-1', name: 'Queijo Cheddar Extra', price: 4.50 },
          { id: 'add-2', name: 'Bacon Crispy Extra', price: 6.00 },
          { id: 'add-3', name: 'Ovo Frito', price: 3.50 },
          { id: 'add-4', name: 'Maionese de Ervas Especial', price: 3.00 },
        ],
      },
    ],
  },
  {
    id: 'prod-classic-burger',
    categoryId: 'cat-burgers',
    name: 'Classic Burger',
    description: '180g de carne angus, queijo cheddar, alface, tomate e pão brioche tostado na manteiga.',
    price: 32.90,
    imageUrl: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&auto=format&fit=crop&q=80',
    badge: 'Destaque',
    isAvailable: true,
  },
  {
    id: 'prod-double-bacon',
    categoryId: 'cat-burgers',
    name: 'Double Bacon Burger',
    description: 'Dois blends 150g, muito bacon crocante, cheddar duplo e molho barbecue artesanal.',
    price: 42.90,
    originalPrice: 48.00,
    imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=600&auto=format&fit=crop&q=80',
    badge: 'Oferta do Dia',
    isAvailable: true,
  },
  {
    id: 'prod-batata-rustica',
    categoryId: 'cat-porcoes',
    name: 'Batata Rústica Grande',
    description: 'Batatas rústicas douradas com alecrim, alho assado e sal grosso. Acompanha molho da casa.',
    price: 22.00,
    imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80',
    isAvailable: true,
  },
  {
    id: 'prod-churrasco-misto',
    categoryId: 'cat-churrasco',
    name: 'Churrasco Misto (p/ 2 pessoas)',
    description: 'Picanha, linguiça toscana e sobrecoxa grelhados na brasa. Acompanha arroz biro-biro, farofa e vinagrete.',
    price: 89.90,
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80',
    badge: 'Mais Vendido',
    isAvailable: true,
  },
  {
    id: 'prod-pizza-pepperoni',
    categoryId: 'cat-pizzas',
    name: 'Pizza Pepperoni Especial',
    description: 'Massa de fermentação natural de 48h, molho de tomate pelado, mozzarella fresca, pepperoni fatiado e manjericão.',
    price: 54.00,
    imageUrl: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&auto=format&fit=crop&q=80',
    badge: 'Destaque',
    isAvailable: true,
  },
  {
    id: 'prod-combo-familia',
    categoryId: 'cat-destaques',
    name: 'Combo Família Andorinha',
    description: '2 Burgers Especiais + 1 Batata Rústica Grande + 1 Refrigerante 1L.',
    price: 79.90,
    originalPrice: 98.00,
    imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&auto=format&fit=crop&q=80',
    badge: 'Oferta do Dia',
    isAvailable: true,
  },
  {
    id: 'prod-coca-cola-350ml',
    categoryId: 'cat-bebidas',
    name: 'Coca-Cola 350ml',
    description: 'Lata 350ml trincando de gelada.',
    price: 7.00,
    imageUrl: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop&q=80',
    isAvailable: true,
  },
  {
    id: 'prod-suco-laranja',
    categoryId: 'cat-bebidas',
    name: 'Suco Natural de Laranja 500ml',
    description: 'Feito na hora com laranjas selecionadas sem adição de açúcar.',
    price: 12.00,
    imageUrl: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=600&auto=format&fit=crop&q=80',
    isAvailable: true,
  },
  {
    id: 'prod-milkshake-morango',
    categoryId: 'cat-sobremesas',
    name: 'Milkshake de Morango Gourmet',
    description: 'Sorvete cremoso com morangos frescos, chantilly e calda artesanal de frutos vermelhos.',
    price: 22.00,
    imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&auto=format&fit=crop&q=80',
    badge: 'Novo',
    isAvailable: true,
  },
];

let orders: any[] = [
  {
    id: 'ord-88219',
    displayNumber: '#88219',
    customerName: 'Carlos Eduardo',
    customerPhone: '(11) 99887-6655',
    deliveryType: 'delivery',
    address: {
      street: 'Av. Paulista',
      number: '1000',
      complement: 'Apto 122 - Bloco B',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
    },
    items: [
      {
        cartItemId: 'item-1',
        product: products[0],
        quantity: 2,
        selectedOptions: [],
        notes: 'Carne 180g, Queijo Prato, Bacon',
        itemTotalPrice: 78.00,
      },
      {
        cartItemId: 'item-2',
        product: products[3],
        quantity: 1,
        selectedOptions: [],
        notes: 'Com alecrim e sal grosso',
        itemTotalPrice: 22.00,
      },
      {
        cartItemId: 'item-3',
        product: products[7],
        quantity: 2,
        selectedOptions: [],
        itemTotalPrice: 14.00,
      }
    ],
    subtotal: 114.00,
    deliveryFee: 0,
    discount: 0,
    total: 114.00,
    paymentMethod: 'pix',
    paymentStatus: 'paid',
    status: 'delivering',
    customerNotes: 'Por favor, não tocar a campainha, bebê dormindo. Deixar na portaria.',
    estimatedTime: '12:45 - 13:00',
    remainingMinutes: 15,
    createdAt: new Date().toISOString(),
    driver: {
      name: 'Carlos Oliveira',
      rating: 4.9,
      vehicle: 'Honda Biz (ABC-1234)',
      plate: 'ABC-1234',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      phone: '(11) 97777-8888',
    },
  },
  {
    id: 'ord-88218',
    displayNumber: '#88218',
    customerName: 'Mariana Souza',
    customerPhone: '(11) 98111-2233',
    deliveryType: 'delivery',
    address: {
      street: 'Rua das Araras',
      number: '123',
      complement: 'Bloco B, Apt 402',
      neighborhood: 'Vila Mariana',
      city: 'São Paulo',
      state: 'SP',
    },
    items: [
      {
        cartItemId: 'item-201',
        product: products[6],
        quantity: 1,
        selectedOptions: [],
        itemTotalPrice: 79.90,
      }
    ],
    subtotal: 79.90,
    deliveryFee: 7.00,
    discount: 10.00,
    total: 76.90,
    paymentMethod: 'credit',
    paymentStatus: 'paid',
    status: 'preparing',
    estimatedTime: '13:10 - 13:25',
    remainingMinutes: 25,
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/settings', (req, res) => {
    res.json(storeSettings);
  });

  app.put('/api/settings', (req, res) => {
    storeSettings = { ...storeSettings, ...req.body };
    res.json(storeSettings);
  });

  app.get('/api/categories', (req, res) => {
    res.json(categories);
  });

  app.post('/api/categories', (req, res) => {
    categories = req.body;
    res.json(categories);
  });

  app.get('/api/products', (req, res) => {
    res.json(products);
  });

  app.post('/api/products', (req, res) => {
    const newProd = req.body;
    const index = products.findIndex((p) => p.id === newProd.id);
    if (index >= 0) {
      products[index] = newProd;
    } else {
      products.unshift(newProd);
    }
    res.json(newProd);
  });

  app.delete('/api/products/:id', (req, res) => {
    products = products.filter((p) => p.id !== req.params.id);
    res.json({ success: true });
  });

  app.get('/api/orders', (req, res) => {
    res.json(orders);
  });

  app.get('/api/orders/:id', (req, res) => {
    const id = req.params.id;
    const order = orders.find((o) => o.id === id || o.displayNumber === id || o.displayNumber === `#${id}`);
    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ error: 'Order not found' });
    }
  });

  app.post('/api/orders', (req, res) => {
    const newOrder = req.body;
    orders.unshift(newOrder);
    res.status(201).json(newOrder);
  });

  app.patch('/api/orders/:id/status', (req, res) => {
    const id = req.params.id;
    const { status } = req.body;
    const order = orders.find((o) => o.id === id || o.displayNumber === id);
    if (order) {
      order.status = status;
      if (status === 'delivering' && !order.driver) {
        order.driver = {
          name: 'Carlos Oliveira',
          rating: 4.9,
          vehicle: 'Honda Biz (ABC-1234)',
          plate: 'ABC-1234',
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          phone: '(11) 97777-8888',
        };
      }
      res.json(order);
    } else {
      res.status(404).json({ error: 'Order not found' });
    }
  });

  // Vite middleware in dev, static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
