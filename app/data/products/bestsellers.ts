import { products } from "../products";

export const bestsellerProductIds = [
  "sunshine-hug-curtain-tiebacks",
  "bubbles-the-little-whale-keychain",
  "cocoa-quartet-bag-charm",
  "ivory-rosette",
  "daisy-bloom-crochet-pot",
  "sunflower-bouquet",
  "daisy-flower-bouquet",
  "burgundy-cream-duo-bag-charm",
  "wiggle-buddy-keychain",
  "polka-paw-bow-tie",
  "pearl-petal-hair-accessory",
  "vanilla-bow-scrunchie",
  "bumble-boop-car-charm",
  "ivory-bellflower-bag-charm",
] as const;

const bestsellerProductIdSet = new Set<string>(bestsellerProductIds);

export const bestsellerProducts = bestsellerProductIds.flatMap((id) => {
  const product = products.find((item) => item.id === id);
  return product ? [product] : [];
});

export const isBestseller = (productId: string) => bestsellerProductIdSet.has(productId);
