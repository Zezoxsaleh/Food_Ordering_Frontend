// data/restaurants.js
export const RESTAURANTS = [  {
    id: 1, name: "Cairo Grill House", area: "Zamalek", lat: 30.0609, lng: 31.2194, cuisine: "Egyptian", rating: 4.8, deliveryTime: "25–35", minOrder: 80,
    image: "/imgs/cairo-grill.webp", coverColor: "#3d1a00", isOpen: true, badge: "Popular",
    description: "Authentic Egyptian street food elevated to restaurant quality.",
    items: [
      { id: 101, name: "Koshary Deluxe",     price: 55,  category: "Mains",   Image: "/imgs/Koshary Deluxe.webp", desc: "Lentils, rice, pasta with crispy onions & spiced tomato sauce" },
      { id: 102, name: "Hawawshi",           price: 75,  category: "Mains",   Image: "/imgs/Hawawshi.webp", desc: "Spiced minced meat baked in crispy bread" },
      { id: 103, name: "Ful Medames Bowl",   price: 45,  category: "Mains",   Image: "/imgs/Ful Medames Bowl.webp", desc: "Slow-cooked fava beans with olive oil & lemon" },
      { id: 104, name: "Baladi Salad",       price: 40,  category: "Salads",  Image: "/imgs/Baladi Salad.webp", desc: "Fresh tomatoes, cucumber, herbs & tahini" },
      { id: 105, name: "Ayran",              price: 25,  category: "Drinks",  Image: "/imgs/Ayran.webp", desc: "Chilled salted yogurt drink" },
      { id: 106, name: "Om Ali",             price: 60,  category: "Desserts",Image: "/imgs/Om Ali.webp", desc: "Classic Egyptian bread pudding with cream & nuts" },
    ]
  },
  {
    id: 2, name: "Burger Republic", area: "Nasr City", lat: 30.0511, lng: 31.3656, cuisine: "American", rating: 4.6, deliveryTime: "20–30", minOrder: 60,
    image: "/imgs/burger-republic.webp", coverColor: "#1a0a00", isOpen: true, badge: "New",
    description: "Smash-style burgers crafted with premium Angus beef.",
    items: [
      { id: 201, name: "Classic Smash",      price: 90,  category: "Burgers", Image: "/imgs/Classic Smash.webp", desc: "Double smash patty, American cheese, pickles, special sauce" },
      { id: 202, name: "BBQ Ranch Melt",     price: 105, category: "Burgers", Image: "/imgs/BBQ Ranch Melt.webp", desc: "Bacon, cheddar, caramelized onions, BBQ ranch" },
      { id: 203, name: "Crispy Chicken",     price: 85,  category: "Burgers", Image: "/imgs/Crispy Chicken.webp", desc: "Southern-fried chicken thigh, coleslaw, hot honey" },
      { id: 204, name: "Loaded Fries",       price: 55,  category: "Sides",   Image: "/imgs/Loaded Fries.webp", desc: "Crispy fries topped with cheese sauce & jalapeños" },
      { id: 205, name: "Onion Rings",        price: 45,  category: "Sides",   Image: "/imgs/Onion Rings.webp", desc: "Beer-battered, golden, with chipotle mayo" },
      { id: 206, name: "Milkshake",          price: 65,  category: "Drinks",  Image: "/imgs/Milkshake.webp", desc: "Thick shake: chocolate, vanilla, or strawberry" },
    ]
  },
  {
    id: 3, name: "Sakura Sushi", area: "Maadi", lat: 29.9602, lng: 31.2569, cuisine: "Japanese", rating: 4.9, deliveryTime: "30–45", minOrder: 120,
    image: "/imgs/sakura-sushi.webp", coverColor: "#001a0e", isOpen: true, badge: "Top Rated",
    description: "Edo-style sushi with sustainably sourced fish.",
    items: [
      { id: 301, name: "Salmon Nigiri (2pc)", price: 85,  category: "Nigiri",  Image: "/imgs/Salmon Nigiri (2pc).webp", desc: "Fresh Atlantic salmon over seasoned sushi rice" },
      { id: 302, name: "Dragon Roll",         price: 145, category: "Rolls",   Image: "/imgs/Dragon Roll.webp", desc: "Shrimp tempura inside, avocado on top" },
      { id: 303, name: "Spicy Tuna Roll",     price: 120, category: "Rolls",   Image: "/imgs/Spicy Tuna Roll.webp", desc: "Diced tuna, cucumber, spicy mayo, sriracha" },
      { id: 304, name: "Edamame",             price: 40,  category: "Starters",Image: "/imgs/Edamame.webp", desc: "Steamed & salted young soybeans" },
      { id: 305, name: "Miso Soup",           price: 30,  category: "Starters",Image: "/imgs/Miso Soup.webp", desc: "Tofu, wakame seaweed, green onion in dashi broth" },
      { id: 306, name: "Matcha Ice Cream",    price: 50,  category: "Desserts",Image: "/imgs/Matcha Ice Cream.webp", desc: "House-made with ceremonial grade matcha" },
    ]
  },
  {
    id: 4, name: "Pizza Palazzo", area: "Heliopolis", lat: 30.0875, lng: 31.3225, cuisine: "Italian", rating: 4.5, deliveryTime: "25–40", minOrder: 70,
    image: "/imgs/pizza-palazzo.webp", coverColor: "#1a001a", isOpen: false, badge: null,
    description: "Neapolitan-style pizzas baked in a wood-fired oven at 450°C.",
    items: [
      { id: 401, name: "Margherita Verace",  price: 95,  category: "Pizzas",  Image: "/imgs/Margherita Verace.webp", desc: "San Marzano tomato, fior di latte, fresh basil, EVOO" },
      { id: 402, name: "Diavola",            price: 115, category: "Pizzas",  Image: "/imgs/Diavola.webp", desc: "Spicy Calabrian salami, smoked mozzarella, chili oil" },
      { id: 403, name: "Quattro Formaggi",   price: 125, category: "Pizzas",  Image: "/imgs/Quattro Formaggi.webp", desc: "Mozzarella, gorgonzola, pecorino, ricotta" },
      { id: 404, name: "Arancini",           price: 60,  category: "Starters",Image: "/imgs/Arancini.webp", desc: "Crispy rice balls stuffed with ragù & peas" },
      { id: 405, name: "Tiramisu",           price: 70,  category: "Desserts",Image: "/imgs/Tiramisu.webp", desc: "Classic with savoiardi, mascarpone & espresso" },
      { id: 406, name: "San Pellegrino",     price: 30,  category: "Drinks",  Image: "/imgs/San Pellegrino.webp", desc: "Sparkling mineral water, 500ml" },
    ]
  }, ]
export const STATUS_FLOW = ["Placed", "Confirmed", "Preparing", "On the way", "Delivered"]
export const STATUS_COLORS = { Placed: "#6b6660", Confirmed: "#5b8dd9", Preparing: "#f5a623",
  "On the way": "#9b59b6", Delivered: "#4caf7d" }
export const STATUS_EMOJI = { Placed: "📋", Confirmed: "✅", Preparing: "👨‍🍳", "On the way": "🚴", Delivered: "🏠" }

