import type { Product } from "./types";

export const winterCollectionProducts: Product[] = [
  {
    id: "spider-man-beanie",
    name: "Spider Man Beanie",
    price: "₹650",
    image: "/product_images/winter-collection/Spider Man Beanie.png",
    images: [
      "/product_images/winter-collection/Spider Man Beanie.png",
      "/product_images/winter-collection/Midnight Spidey Beanie.png",
      "/product_images/winter-collection/Spider-Gwen Beanie.png",
    ],
    variants: [
      { name: "Spider Man Beanie", image: "/product_images/winter-collection/Spider Man Beanie.png" },
      { name: "Midnight Spidey Beanie", image: "/product_images/winter-collection/Midnight Spidey Beanie.png" },
      { name: "Spider Gwen Beanie", image: "/product_images/winter-collection/Spider-Gwen Beanie.png" },
    ],
    category: "Winter Collection",
    categoryAnchor: "category-winter-collection",
    description: "A cozy handmade spiderman-inspired crochet beanie featuring iconic character eyes in fun colour combinations. Soft, stylish, and full of personality, it's the perfect winter accessory for superhero fans of all ages. 🕷️",
  },
  {
    id: "lavender-pearl-beanie",
    name: "Lavender Pearl Beanie",
    price: "₹550",
    image: "/product_images/winter-collection/Lavender Pearl Beanie.png",
    category: "Winter Collection",
    categoryAnchor: "category-winter-collection",
    description: "A cozy handmade lavender crochet beanie featuring a delicate white flower with a pearl centre. A charming blend of warmth and elegance, perfect for adding a soft, floral touch to your winter style.",
  },
];
