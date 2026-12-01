import type { Product } from "./types";

export const seasonalProducts: Product[] = [
  {
    id: "christmas-tree-decor",
    name: "Christmas Tree Decor\n(Set of 10)",
    price: "₹449",
    image: "/product_images/seasonal/Christmas Tree Decor.png",
    category: "Home Décor",
    description: "Add a handmade touch to your Christmas celebrations with this adorable set of 10 crochet ornaments. Featuring festive trees, bells, stars, Santa and more, they're perfect for decorating your Christmas tree!",
  },
    {
    id: "santa-claus-crochet-ornament",
    name: "Santa Claus Crochet Ornament 🎅",
    price: "₹99",
    image: "/product_images/seasonal/Santa Claus Crochet Ornament.png",
    category: "Home Décor",
    description: "A cute handmade crochet Santa ornament with a fluffy white beard and a festive red hat. Perfect for adding a little handmade magic to your Christmas tree!",
    bundleOptions: [
      { label: "Buy 1", quantity: 1, price: "₹99" },
      { label: "Buy 5", quantity: 5, price: "₹399" },
    ],
  },
    {
    id: "rudolph-the-reindeer-crochet-ornament",
    name: "Rudolph The Reindeer Crochet Ornament 🦌",
    price: "₹149",
    image: "/product_images/seasonal/Rudolph The Reindeer Crochet Ornament.png",
    category: "Home Décor",
    description: "A cute handmade crochet reindeer with a bright red nose, adorable antlers and a cheerful smile. Perfect for adding a little festive charm to your Christmas tree!",
    bundleOptions: [
      { label: "Buy 1", quantity: 1, price: "₹149" },
      { label: "Buy 5", quantity: 5, price: "₹449" },
    ],
  },
    {
    id: "christmas-angel-crochet-ornament",
    name: "Christmas Angel Crochet Ornament 👼\n",
    price: "₹99",
    image: "/product_images/seasonal/Christmas Angel Crochet Ornament.png",
    category: "Home Décor",
    description: "A sweet handmade crochet angel with delicate wings, a pretty red bow and an adorable little smile. A lovely addition to your Christmas tree",
    bundleOptions: [
      { label: "Buy 1", quantity: 1, price: "₹99" },
      { label: "Buy 5", quantity: 5, price: "₹399" },
    ],
  },
    {
    id: "jingle-bells-crochet-ornament",
    name: "Jingle Bells Crochet Ornament 🔔\n(Set of 6)",
    price: "₹299",
    image: "/product_images/seasonal/Jingle Bells Crochet Ornament.png",
    category: "Home Décor",
    description: "Handmade crochet bells in festive red and yellow, decorated with delicate pearl accents. A lovely little addition to your Christmas tree!",
  },
    {
    id: "mini-christmas-bauble-ornaments 🎄",
    name: "Mini Christmas Bauble Ornaments 🎄\n(Set of 6)",
    price: "₹199",
    image: "/product_images/seasonal/Mini Christmas Bauble Ornaments.png",
    category: "Home Décor",
    description: "Cute handmade crochet baubles in festive red and yellow, finished with colourful beads and hanging loops. Perfect for adding a handmade touch to your Christmas tree!",
  },
];
