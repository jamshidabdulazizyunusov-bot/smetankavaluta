import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Game, Package, Region, User, Purchase, WebhookLog, ChatMessage, Review, PromoCode } from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json());

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "db.json");

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Default Seed Data
const DEFAULT_GAMES: Game[] = [
  {
    id: 'pubg',
    name: 'PUBG Mobile',
    category: 'Battle Royale',
    image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=600&q=80',
    active: true,
    minPrice: 0.99,
    description: "PUBG Mobile uchun xavfsiz va tezkor Unknown Cash (UC) to'ldirish xizmati."
  },
  {
    id: 'mlbb',
    name: 'Mobile Legends',
    category: 'MOBA',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
    active: true,
    minPrice: 1.20,
    description: 'Mobile Legends diamonds (olmos) sotib olish va kiritilgan IDga tezkor yuborish.'
  },
  {
    id: 'freefire',
    name: 'Free Fire',
    category: 'Battle Royale',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80',
    active: true,
    minPrice: 0.80,
    description: "Free Fire Diamonds to'ldirish va maxsus imtiyozli promo-paketlarga ega bo'lish."
  },
  {
    id: 'valorant',
    name: 'Valorant',
    category: 'FPS Shooters',
    image: 'https://images.unsplash.com/photo-1553481187-be93c21490a9?auto=format&fit=crop&w=600&q=80',
    active: true,
    minPrice: 4.99,
    description: 'Valorant Points (VP) sotib olish va o\'yin ichidagi eng sara skinlarni ochish!'
  },
  {
    id: 'steam',
    name: 'Steam Global',
    category: 'PC Games',
    image: 'https://images.unsplash.com/photo-1612287230202-1bf1d85d1bdf?auto=format&fit=crop&w=600&q=80',
    active: true,
    minPrice: 5.00,
    description: "Steam global hamyon hisobini tezkor komissiyalarsiz to'ldirish xizmati."
  },
  {
    id: 'standoff2',
    name: 'Standoff 2',
    category: 'FPS Shooters',
    image: 'https://images.unsplash.com/photo-1601987077677-5346c0c57d3f?auto=format&fit=crop&w=600&q=80',
    active: true,
    minPrice: 0.99,
    description: "Standoff 2 oltin (Gold) hamda doimiy yangilanib turadigan keyslarni onlayn sotib olish."
  },
  {
    id: 'brawlstars',
    name: 'Brawl Stars',
    category: 'MOBA',
    image: 'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&w=600&q=80',
    active: true,
    minPrice: 1.10,
    description: "Brawl Stars Gems (Olmoslar) va Brawl Pass bilan unikal brawlerlarni tezkor ochish!"
  },
  {
    id: 'cs2',
    name: 'CS2 Prime & Skins',
    category: 'FPS Shooters',
    image: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?auto=format&fit=crop&w=600&q=80',
    active: true,
    minPrice: 4.99,
    description: "Counter-Strike 2 Prime Status, keyslar va unikal qurol skinlari hamyonbop variantda."
  }
];

const DEFAULT_PACKAGES: Package[] = [
  // PUBG
  { id: 'p1', gameId: 'pubg', name: '60 UC', ucAmount: 60, ucBonus: 0, priceUSD: 0.99, active: true },
  { id: 'p2', gameId: 'pubg', name: '325 UC', ucAmount: 300, ucBonus: 25, priceUSD: 4.99, active: true },
  { id: 'p3', gameId: 'pubg', name: '660 UC', ucAmount: 600, ucBonus: 60, priceUSD: 9.99, active: true },
  { id: 'p4', gameId: 'pubg', name: '1800 UC', ucAmount: 1500, ucBonus: 300, priceUSD: 24.99, active: true },
  { id: 'p5', gameId: 'pubg', name: '3850 UC', ucAmount: 3200, ucBonus: 650, priceUSD: 49.99, active: true },
  { id: 'p6', gameId: 'pubg', name: '8100 UC', ucAmount: 6000, ucBonus: 2100, priceUSD: 99.99, active: true },

  // Mobile Legends
  { id: 'm1', gameId: 'mlbb', name: '86 Diamonds', ucAmount: 78, ucBonus: 8, priceUSD: 1.50, active: true },
  { id: 'm2', gameId: 'mlbb', name: '172 Diamonds', ucAmount: 156, ucBonus: 16, priceUSD: 2.99, active: true },
  { id: 'm3', gameId: 'mlbb', name: '257 Diamonds', ucAmount: 234, ucBonus: 23, priceUSD: 4.49, active: true },
  { id: 'm4', gameId: 'mlbb', name: '706 Diamonds', ucAmount: 625, ucBonus: 81, priceUSD: 11.99, active: true },

  // Free Fire
  { id: 'f1', gameId: 'freefire', name: '100 Olmos', ucAmount: 100, ucBonus: 10, priceUSD: 0.99, active: true },
  { id: 'f2', gameId: 'freefire', name: '310 Olmos', ucAmount: 310, ucBonus: 31, priceUSD: 2.99, active: true },
  { id: 'f3', gameId: 'freefire', name: '520 Olmos', ucAmount: 520, ucBonus: 60, priceUSD: 4.99, active: true },

  // Valorant
  { id: 'v1', gameId: 'valorant', name: '475 VP', ucAmount: 475, ucBonus: 0, priceUSD: 4.99, active: true },
  { id: 'v2', gameId: 'valorant', name: '1000 VP', ucAmount: 1000, ucBonus: 50, priceUSD: 9.99, active: true },
  { id: 'v3', gameId: 'valorant', name: '2050 VP', ucAmount: 2050, ucBonus: 120, priceUSD: 19.99, active: true },

  // Steam
  { id: 's1', gameId: 'steam', name: '5 USD Balans', ucAmount: 5, ucBonus: 0, priceUSD: 5.00, active: true },
  { id: 's2', gameId: 'steam', name: '10 USD Balans', ucAmount: 10, ucBonus: 1, priceUSD: 10.00, active: true },
  { id: 's3', gameId: 'steam', name: '25 USD Balans', ucAmount: 25, ucBonus: 3, priceUSD: 25.00, active: true },
  { id: 's4', gameId: 'steam', name: '50 USD Balans', ucAmount: 50, ucBonus: 8, priceUSD: 50.00, active: true },

  // Standoff 2
  { id: 'st1', gameId: 'standoff2', name: '100 Gold', ucAmount: 100, ucBonus: 0, priceUSD: 1.20, active: true },
  { id: 'st2', gameId: 'standoff2', name: '500 Gold', ucAmount: 500, ucBonus: 25, priceUSD: 4.99, active: true },
  { id: 'st3', gameId: 'standoff2', name: '1000 Gold', ucAmount: 1000, ucBonus: 100, priceUSD: 8.99, active: true },

  // Brawl Stars
  { id: 'b1', gameId: 'brawlstars', name: '30 Gems', ucAmount: 30, ucBonus: 0, priceUSD: 1.99, active: true },
  { id: 'b2', gameId: 'brawlstars', name: '80 Gems', ucAmount: 80, ucBonus: 5, priceUSD: 4.99, active: true },
  { id: 'b3', gameId: 'brawlstars', name: '170 Gems', ucAmount: 170, ucBonus: 15, priceUSD: 9.99, active: true },

  // CS2
  { id: 'cs1', gameId: 'cs2', name: 'Graffiti Case', ucAmount: 1, ucBonus: 0, priceUSD: 2.50, active: true },
  { id: 'cs2_p2', gameId: 'cs2', name: 'Operation Case', ucAmount: 1, ucBonus: 0, priceUSD: 5.99, active: true },
  { id: 'cs3', gameId: 'cs2', name: 'Prime Upgrade', ucAmount: 1, ucBonus: 0, priceUSD: 14.99, active: true }
];

const DEFAULT_REGIONS: Region[] = [
  { code: 'UZ', name: "O'zbekiston", currency: 'UZS', symbol: "so'm", rateToUSD: 12600 },
  { code: 'TR', name: 'Turkiya', currency: 'TRY', symbol: 'TL', rateToUSD: 32.5 },
  { code: 'US', name: 'United States', currency: 'USD', symbol: '$', rateToUSD: 1.0 }
];

const DEFAULT_USERS: User[] = [
  {
    id: 'u1',
    username: 'smetanka67',
    email: 'admin@smetanka.uz',
    password: 'smetanka_secret_admin_2026', // Stored cleanly on backend
    balanceUSD: 1000.00,
    isAdmin: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'u_admin_simple',
    username: 'admin',
    email: 'admin@smetanka.com',
    password: 'admin',
    balanceUSD: 5000.00,
    isAdmin: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'u2',
    username: 'jamshid_pro',
    email: 'jamshidabdulazizyunusov@gmail.com',
    password: 'password123',
    balanceUSD: 75.50,
    isAdmin: true,
    createdAt: new Date().toISOString()
  }
];

const DEFAULT_PROMOS: PromoCode[] = [
  { id: 'pr1', code: 'SMETANKA2026', rewardUSD: 5.00, active: true, usedBy: [] },
  { id: 'pr2', code: 'FREEGOLD', rewardUSD: 2.50, active: true, usedBy: [] },
  { id: 'pr3', code: 'EID2026', rewardUSD: 10.00, active: true, usedBy: [] }
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'r1',
    username: 'Shohruh_FF',
    stars: 5,
    text: "O'zbekistondagi eng tezkor va ishonchli xizmat ekan, diamonds FF o'yinimga 2 daqiqada tushdi! Rahmat smetanka valyuta xizmatiga!",
    createdAt: new Date().toISOString(),
    gameId: 'freefire',
    gameName: 'Free Fire'
  },
  {
    id: 'r2',
    username: 'Ruler_PUBG',
    stars: 5,
    text: "Midasbuy bilan deyarli farqi yo'q, narxlar juda ham arzon ekan, hammaga tavsiya qilaman. Ayniqsa balans tizimi ajoyib ishlanyapti.",
    createdAt: new Date().toISOString(),
    gameId: 'pubg',
    gameName: 'PUBG Mobile'
  }
];

interface DBStructure {
  games: Game[];
  packages: Package[];
  regions: Region[];
  users: User[];
  purchases: Purchase[];
  webhookLogs: WebhookLog[];
  promoCodes: PromoCode[];
  chatMessages: ChatMessage[];
  reviews: Review[];
}

const loadDB = (): DBStructure => {
  if (!fs.existsSync(DB_FILE)) {
    const fresh: DBStructure = {
      games: DEFAULT_GAMES,
      packages: DEFAULT_PACKAGES,
      regions: DEFAULT_REGIONS,
      users: DEFAULT_USERS,
      purchases: [],
      webhookLogs: [],
      promoCodes: DEFAULT_PROMOS,
      chatMessages: [],
      reviews: DEFAULT_REVIEWS
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(fresh, null, 2));
    return fresh;
  }
  try {
    const content = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Failed to parse db, rebuilding default structure...", err);
    const fresh: DBStructure = {
      games: DEFAULT_GAMES,
      packages: DEFAULT_PACKAGES,
      regions: DEFAULT_REGIONS,
      users: DEFAULT_USERS,
      purchases: [],
      webhookLogs: [],
      promoCodes: DEFAULT_PROMOS,
      chatMessages: [],
      reviews: DEFAULT_REVIEWS
    };
    return fresh;
  }
};

const saveDB = (db: DBStructure) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
};

// Endpoints
app.get("/api/data", (req, res) => {
  const db = loadDB();
  res.json({
    games: db.games,
    packages: db.packages,
    regions: db.regions,
    purchases: db.purchases,
    webhookLogs: db.webhookLogs,
    promoCodes: db.promoCodes,
    reviews: db.reviews,
  });
});

app.post("/api/users/login", (req, res) => {
  const { username, password } = req.body;
  const db = loadDB();
  const user = db.users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
  );

  if (user) {
    // Return user without password
    const { password: _, ...safeUser } = user;
    res.json({ success: true, user: safeUser });
  } else {
    res.status(401).json({ success: false, message: "Username yoki parol noto'g'ri kiritildi!" });
  }
});

app.post("/api/users/register", (req, res) => {
  const { username, email, password } = req.body;
  const db = loadDB();

  const exists = db.users.find(
    (u) => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
  );

  if (exists) {
    return res.status(400).json({ success: false, message: "Bu foydalanuvchi yoki email allaqachon mavjud!" });
  }

  const newUser: User = {
    id: "u_" + Math.random().toString(36).substring(2, 11),
    username,
    email,
    password,
    balanceUSD: 5.00, // 5$ initial bonus to test immediately!
    isAdmin: false,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  saveDB(db);

  const { password: _, ...safeUser } = newUser;
  res.json({ success: true, user: safeUser });
});

// Admin gets list of users with full passwords to manage details
app.get("/api/admin/users", (req, res) => {
  const db = loadDB();
  res.json({ success: true, users: db.users });
});

// Admin updates user details (balance, admin status, role)
app.post("/api/admin/users/update", (req, res) => {
  const { userId, balanceUSD, isAdmin, username, email, password } = req.body;
  const db = loadDB();
  db.users = db.users.map((u) => {
    if (u.id === userId) {
      return {
        ...u,
        username: username !== undefined ? username : u.username,
        email: email !== undefined ? email : u.email,
        password: password !== undefined ? password : u.password,
        balanceUSD: balanceUSD !== undefined ? Number(balanceUSD) : u.balanceUSD,
        isAdmin: isAdmin !== undefined ? Boolean(isAdmin) : u.isAdmin,
      };
    }
    return u;
  });
  saveDB(db);
  res.json({ success: true, users: db.users });
});

// Admin delete user
app.post("/api/admin/users/delete", (req, res) => {
  const { userId } = req.body;
  const db = loadDB();
  db.users = db.users.filter((u) => u.id !== userId);
  saveDB(db);
  res.json({ success: true, users: db.users });
});

// Save or Update Game
app.post("/api/admin/games/save", (req, res) => {
  const game: Game = req.body;
  const db = loadDB();
  const index = db.games.findIndex((g) => g.id === game.id);
  if (index !== -1) {
    db.games[index] = game;
  } else {
    db.games.push(game);
  }
  saveDB(db);
  res.json({ success: true, games: db.games });
});

// Delete Game
app.post("/api/admin/games/delete", (req, res) => {
  const { gameId } = req.body;
  const db = loadDB();
  db.games = db.games.filter((g) => g.id !== gameId);
  db.packages = db.packages.filter((p) => p.gameId !== gameId);
  saveDB(db);
  res.json({ success: true, games: db.games, packages: db.packages });
});

// Save or Update Package
app.post("/api/admin/packages/save", (req, res) => {
  const pkg: Package = req.body;
  const db = loadDB();
  const index = db.packages.findIndex((p) => p.id === pkg.id);
  if (index !== -1) {
    db.packages[index] = pkg;
  } else {
    db.packages.push(pkg);
  }
  saveDB(db);
  res.json({ success: true, packages: db.packages });
});

// Delete Package
app.post("/api/admin/packages/delete", (req, res) => {
  const { packageId } = req.body;
  const db = loadDB();
  db.packages = db.packages.filter((p) => p.id !== packageId);
  saveDB(db);
  res.json({ success: true, packages: db.packages });
});

// Submit Purchase
app.post("/api/purchases", (req, res) => {
  const purchase: Purchase = req.body;
  const db = loadDB();

  // Subtract user balance if payment method is BALANCE
  if (purchase.paymentMethod === "BALANCE" && purchase.userId) {
    const user = db.users.find((u) => u.id === purchase.userId);
    if (!user || user.balanceUSD < purchase.amountUSD) {
      return res.status(400).json({ success: false, message: "Balansda yetarli mablag' mavjud emas!" });
    }
    user.balanceUSD = Math.max(0, user.balanceUSD - purchase.amountUSD);
  }

  db.purchases.unshift(purchase);

  // Generate real Webhook log
  const webhook: WebhookLog = {
    id: "evt_" + Math.random().toString(36).substring(2, 10),
    timestamp: new Date().toISOString(),
    status: "PROCESSED",
    payload: JSON.stringify({
      event: "payment.completed",
      orderId: purchase.id,
      gameId: purchase.gameId,
      playerID: purchase.playerID,
      playerNickname: purchase.playerNickname,
      amountUSD: purchase.amountUSD,
      packageName: purchase.packageName,
      paymentMethod: purchase.paymentMethod,
      txHash: purchase.txHash
    }, null, 2)
  };
  db.webhookLogs.unshift(webhook);

  saveDB(db);
  res.json({ success: true, purchase, user: purchase.userId ? db.users.find(u => u.id === purchase.userId) : null });
});

// Update Purchase Status
app.post("/api/purchases/update-status", (req, res) => {
  const { purchaseId, status } = req.body;
  const db = loadDB();
  db.purchases = db.purchases.map((p) => {
    if (p.id === purchaseId) {
      return { ...p, status };
    }
    return p;
  });
  saveDB(db);
  res.json({ success: true, purchases: db.purchases });
});

// Apply Promo Code
app.post("/api/promo/apply", (req, res) => {
  const { code, userId } = req.body;
  const db = loadDB();

  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: "Foydalanuvchi hisobi topilmadi!" });
  }

  const promo = db.promoCodes.find((p) => p.code.toUpperCase() === code.trim().toUpperCase());
  if (!promo) {
    return res.status(404).json({ success: false, message: "Ushbu promokod haqiqiy emas!" });
  }

  if (!promo.active) {
    return res.status(400).json({ success: false, message: "Bu promokod allaqachon faolsizlantirilgan!" });
  }

  if (promo.usedBy.includes(userId)) {
    return res.status(400).json({ success: false, message: "Siz bu promokoddan foydalanib bo'lgansiz!" });
  }

  // Grant reward
  user.balanceUSD = Number((user.balanceUSD + promo.rewardUSD).toFixed(2));
  promo.usedBy.push(userId);

  saveDB(db);
  const { password: _, ...safeUser } = user;
  res.json({ success: true, message: `Tabriklaymiz! Hisobingizga +$${promo.rewardUSD} qo'shildi!`, user: safeUser });
});

// Admin Creates Promo Code
app.post("/api/promo/create", (req, res) => {
  const { code, rewardUSD } = req.body;
  const db = loadDB();

  const codeUpper = code.toUpperCase().trim();
  const exists = db.promoCodes.some((p) => p.code === codeUpper);
  if (exists) {
    return res.status(400).json({ success: false, message: "Ushbu promokod allaqachon mavjud!" });
  }

  const newPromo: PromoCode = {
    id: "pr_" + Math.random().toString(36).substring(2, 9),
    code: codeUpper,
    rewardUSD: Number(rewardUSD),
    active: true,
    usedBy: []
  };

  db.promoCodes.push(newPromo);
  saveDB(db);
  res.json({ success: true, promoCodes: db.promoCodes });
});

// Delete promo code
app.post("/api/admin/promo/delete", (req, res) => {
  const { promoId } = req.body;
  const db = loadDB();
  db.promoCodes = db.promoCodes.filter((p) => p.id !== promoId);
  saveDB(db);
  res.json({ success: true, promoCodes: db.promoCodes });
});

// Add Review / Testimonial
app.post("/api/reviews/add", (req, res) => {
  const { username, stars, text, gameId, gameName } = req.body;
  const db = loadDB();

  const newReview: Review = {
    id: "rev_" + Math.random().toString(36).substring(2, 10),
    username: username || "Mehmon",
    stars: Number(stars) || 5,
    text: text || "Ajoyib xizmat!",
    createdAt: new Date().toISOString(),
    gameId: gameId || "pubg",
    gameName: gameName || "PUBG Mobile"
  };

  db.reviews.unshift(newReview);
  saveDB(db);
  res.json({ success: true, reviews: db.reviews });
});

// Support Chat - Get messages (user sees chat with admin, admin gets all tickets of users)
app.get("/api/chat/messages", (req, res) => {
  const { userId } = req.query;
  const db = loadDB();
  
  if (userId) {
    // User sees their conversation with admin
    const chats = db.chatMessages.filter(
      (m) => m.senderId === userId || m.receiverId === userId
    );
    res.json({ success: true, messages: chats });
  } else {
    // Admin gets all chat messages
    res.json({ success: true, messages: db.chatMessages });
  }
});

// Send Chat message
app.post("/api/chat/send", (req, res) => {
  const { senderId, senderName, receiverId, message, isAdmin } = req.body;
  const db = loadDB();

  const newMessage: ChatMessage = {
    id: "msg_" + Math.random().toString(36).substring(2, 11),
    senderId,
    senderName,
    receiverId,
    message,
    timestamp: new Date().toISOString(),
    isAdmin: Boolean(isAdmin)
  };

  db.chatMessages.push(newMessage);
  saveDB(db);
  res.json({ success: true, message: newMessage, messages: db.chatMessages });
});

// Claim Daily Rewards
app.post("/api/users/daily-claim", (req, res) => {
  const { userId } = req.body;
  const db = loadDB();

  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: "Foydalanuvchi topilmadi!" });
  }

  // Generate random daily reward between 0.20$ and 1.50$
  const reward = Number((Math.random() * (1.50 - 0.20) + 0.20).toFixed(2));
  user.balanceUSD = Number((user.balanceUSD + reward).toFixed(2));

  saveDB(db);
  const { password: _, ...safeUser } = user;
  res.json({ success: true, amountClaimed: reward, user: safeUser, message: `Kundalik sovg'a muvaffaqiyatli qabul qilindi! Hisobingizga +$${reward} qo'shildi.` });
});

// Lucky Spin system using user balance
app.post("/api/users/lucky-spin", (req, res) => {
  const { userId, costUSD } = req.body;
  const db = loadDB();

  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ success: false, message: "Foydalanuvchi topilmadi!" });
  }

  const cost = Number(costUSD || 2.0); // Simple spin costs 2 USD
  if (user.balanceUSD < cost) {
    return res.status(400).json({ success: false, message: "Lucky Spin o'ynash uchun balansingiz yetarli emas!" });
  }

  // Subtract cost
  user.balanceUSD = Number((user.balanceUSD - cost).toFixed(2));

  // Determine reward item and dynamic value
  // Reward Options
  const rewards = [
    { type: "USD", value: 0.50, label: "0.50$ Soliq Bonusi" },
    { type: "USD", value: 1.00, label: "1.00$ Qaytarilgan Keshbek" },
    { type: "USD", value: 3.00, label: "3.00$ Omadli Jekpot!" },
    { type: "USD", value: 5.00, label: "5.00$ SUPER JEKPOT!!!" },
    { type: "USD", value: 0.10, label: "0.10$ Kichik Tasalli" },
    { type: "CODE", value: 0, label: "Smetanka Maxfiy Promokod: 'FREEGOLD'" },
    { type: "UC", value: 60, label: "PUBG Mobile 60 UC bepul ID o'tkazmasi!" },
  ];

  // Weighted random
  const rand = Math.random();
  let rewardIdx = 0;
  if (rand < 0.35) {
    rewardIdx = 4; // 0.10$ (35% probability)
  } else if (rand < 0.65) {
    rewardIdx = 0; // 0.50$ (30% probability)
  } else if (rand < 0.85) {
    rewardIdx = 1; // 1.00$ (20% probability)
  } else if (rand < 0.94) {
    rewardIdx = 5; // Promokod (9% probability)
  } else if (rand < 0.97) {
    rewardIdx = 2; // 3.00$ (3% probability)
  } else if (rand < 0.99) {
    rewardIdx = 6; // 60 UC (2% probability)
  } else {
    rewardIdx = 3; // 5.00$ (1% probability)
  }

  const selectedReward = rewards[rewardIdx];

  // If USD reward, directly add to balance
  if (selectedReward.type === "USD") {
    user.balanceUSD = Number((user.balanceUSD + selectedReward.value).toFixed(2));
  }

  saveDB(db);
  const { password: _, ...safeUser } = user;
  res.json({
    success: true,
    reward: selectedReward,
    user: safeUser,
    message: `Siz spin orqali '${selectedReward.label}' yutib oldingiz!`
  });
});

// Vite Middleware & static routes configuration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Professional Full-Stack Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
