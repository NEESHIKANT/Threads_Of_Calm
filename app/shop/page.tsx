"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { products, type Product, type ProductCategory } from "../data/products";
import { seasonalProducts } from "../data/products/seasonal";
import { bestsellerProducts } from "../data/products/bestsellers";
import { CHRISTMAS_ENABLED } from "../christmas-config";

type CartItem = Product & { quantity: number; variantName?: string };
type ShopCategory = "All" | ProductCategory | "Bestsellers" | "Christmas";

const categoryOptions: ShopCategory[] = [
  "All",
  "Bestsellers",
  ...(CHRISTMAS_ENABLED ? ["Christmas" as const] : []),
  "Home Décor",
  "Bag Charms",
  "Fridge Magnets",
  "Key Chains",
  "Car Charms",
  "Pet Products",
  "Earrings",
  "Bookmarks",
  "Accessories",
  "Winter Collection",
];

const getStableProductOrder = (productId: string) => {
  let hash = 2166136261;
  for (let index = 0; index < productId.length; index += 1) {
    hash = Math.imul(hash ^ productId.charCodeAt(index), 16777619);
  }
  return hash >>> 0;
};

const shuffledProducts = [...products].sort((first, second) =>
  getStableProductOrder(first.id) - getStableProductOrder(second.id)
  || first.id.localeCompare(second.id),
);

function ShopPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hasHydratedCart, setHasHydratedCart] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ShopCategory>("All");
  const [query, setQuery] = useState("");
  const [bundleOpenProduct, setBundleOpenProduct] = useState<string | null>(null);
  const [productImageIndexes, setProductImageIndexes] = useState<Record<string, number>>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !navRef.current?.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedCart = localStorage.getItem("threads-of-calm-cart");
      setCart(savedCart
        ? (JSON.parse(savedCart) as CartItem[]).map((item) => {
          const currentProduct = products.find((product) => product.id === item.id);
          return currentProduct ? { ...currentProduct, ...item } : item;
        })
        : []);
    } catch {
      localStorage.removeItem("threads-of-calm-cart");
      setCart([]);
    } finally {
      setHasHydratedCart(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydratedCart || typeof window === "undefined") return;
    localStorage.setItem("threads-of-calm-cart", JSON.stringify(cart));
  }, [cart, hasHydratedCart]);

  useEffect(() => {
    const urlCategory = searchParams.get("category");
    const nextCategory = urlCategory && categoryOptions.includes(urlCategory as ShopCategory)
      ? (urlCategory as ShopCategory)
      : "All";
    setSelectedCategory(nextCategory);
    setQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const categoryProducts = selectedCategory === "Bestsellers"
    ? bestsellerProducts
    : selectedCategory === "Christmas"
      ? seasonalProducts
      : selectedCategory === "All"
        ? shuffledProducts
        : products;
  const filteredProducts = categoryProducts.filter((product) => {
    const matchesCategory = selectedCategory === "All"
      || selectedCategory === "Bestsellers"
      || selectedCategory === "Christmas"
      || product.category === selectedCategory;
    const searchableText = `${product.name} ${product.description} ${product.category}`.toLocaleLowerCase();
    return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery));
  });
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);
  const getProductSlides = (product: Product) => {
    const videoIndex = product.video ? (product.images?.length ? product.images.length : 1) : -1;
    return [
      ...(product.images?.length ? product.images : [product.image]),
      ...(product.video ? [product.video] : []),
    ].map((src, index) => ({
      id: `${product.id}-${index}`,
      src,
      isVideo: product.video ? index === videoIndex : false,
    }));
  };

  const updateCategory = (value: ShopCategory) => {
    setSelectedCategory(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value === "All") {
      params.delete("category");
    } else {
      params.set("category", value);
    }
    if (query.trim()) {
      params.set("q", query.trim());
    } else {
      params.delete("q");
    }
    const nextUrl = params.toString() ? `/shop?${params.toString()}` : "/shop";
    setMobileMenuOpen(false);
    router.push(nextUrl);
  };

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (query.trim()) {
      params.set("q", query.trim());
    } else {
      params.delete("q");
    }
    router.push(params.toString() ? `/shop?${params.toString()}` : "/shop");
  };

  const clearSearch = () => {
    setQuery("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    router.replace(params.toString() ? `/shop?${params.toString()}` : "/shop");
  };

  const changeQuantity = (product: Product & { variantName?: string }, change: number) => {
    setCart((items) => {
      const current = items.find((item) => item.id === product.id && item.variantName === product.variantName);
      if (!current && change > 0) return [...items, { ...product, quantity: change } as CartItem];
      return items
        .map((item) => item.id === product.id && item.variantName === product.variantName
          ? { ...item, ...product, quantity: item.quantity + change }
          : item)
        .filter((item) => item.quantity > 0);
    });
  };

  return (
    <main>
      <nav className="nav shop-nav" ref={navRef}>
        <Link className="brand" href="/" aria-label="Threads of Calm home" onClick={() => setMobileMenuOpen(false)}>
          <img src="/logo.png" alt="Threads of Calm logo" />
        </Link>
        <button
          className="mobile-menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className={`links ${mobileMenuOpen ? "mobile-open" : ""}`}>
          <Link href="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
          <Link className="active" href="/shop" onClick={() => setMobileMenuOpen(false)}>Shop</Link>
          <Link href="/about" onClick={() => setMobileMenuOpen(false)}>About Us</Link>
          <div className="nav-dropdown" onMouseLeave={(event) => {
            const menu = event.currentTarget.querySelector<HTMLDivElement>(".category-menu");
            if (menu) menu.scrollTop = 0;
          }}>
            <Link className="category-trigger" href="/shop" aria-haspopup="true" onClick={() => setMobileMenuOpen(false)}>Categories <span aria-hidden="true">⌄</span></Link>
            <div className="category-menu">
              <Link href="/shop?category=Bestsellers" onClick={() => setMobileMenuOpen(false)}>Bestsellers <small>Our most-loved handmade pieces</small></Link>
              {CHRISTMAS_ENABLED && <Link href="/shop?category=Christmas" onClick={() => setMobileMenuOpen(false)}>Christmas <small>Handmade gifts for festive celebrations</small></Link>}
              <Link href="/shop?category=Home%20D%C3%A9cor" onClick={() => setMobileMenuOpen(false)}>Home Décor <small>Wall hangings & crochet pots</small></Link>
              <Link href="/shop?category=Bag%20Charms" onClick={() => setMobileMenuOpen(false)}>Bag Charms <small>Little handmade accessories</small></Link>
              <Link href="/shop?category=Fridge%20Magnets" onClick={() => setMobileMenuOpen(false)}>Fridge Magnets <small>Cheerful handmade keepsakes</small></Link>
              <Link href="/shop?category=Key%20Chains" onClick={() => setMobileMenuOpen(false)}>Key Chains <small>Bright daily carry accessories</small></Link>
              <Link href="/shop?category=Car%20Charms" onClick={() => setMobileMenuOpen(false)}>Car Charms <small>Bright accessories for your ride</small></Link>
              <Link href="/shop?category=Pet%20Products" onClick={() => setMobileMenuOpen(false)}>Pet Products <small>Cozy handmade pieces for pets</small></Link>
              <Link href="/shop?category=Earrings" onClick={() => setMobileMenuOpen(false)}>Earrings <small>Lightweight crochet accessories</small></Link>
              <Link href="/shop?category=Bookmarks" onClick={() => setMobileMenuOpen(false)}>Bookmarks <small>Pretty little reading companions</small></Link>
              <Link href="/shop?category=Accessories" onClick={() => setMobileMenuOpen(false)}>Accessories <small>Handmade crochet extras</small></Link>
              <Link href="/shop?category=Winter%20Collection" onClick={() => setMobileMenuOpen(false)}>Winter Collection <small>Cozy handmade pieces for the season</small></Link>
            </div>
          </div>
          <Link href="/#contact" onClick={() => setMobileMenuOpen(false)}>Contact</Link>
        </div>
        <div className="actions">
          <Link className="cart" href="/cart" aria-label={`View cart, ${cartCount} items`}>🛒<b>{cartCount}</b></Link>
          <Link className="whatsapp" href="https://wa.me/9040710818?text=Hi%20Sandhya%2C%20I%20want%20to%20know%20more%20about%20your%20products%20and%20pricing.%20Can%20you%20please%20help%20me%3F" onClick={() => setMobileMenuOpen(false)}>◉ &nbsp; Custom Orders</Link>
        </div>
      </nav>

      <section className="all-products-page">
        <header className="all-products-heading">
          <p className="eyebrow">MADE WITH CALM, STITCHED WITH LOVE</p>
          <h1>{selectedCategory === "Bestsellers" ? "Bestsellers" : selectedCategory === "Christmas" ? "Christmas Gifts" : "All Handmade Pieces"} <span>〰</span></h1>
          <p>{selectedCategory === "Bestsellers" ? "Browse our most-loved handmade pieces." : selectedCategory === "Christmas" ? "Handmade gifts for stockings, Secret Santa and cosy celebrations." : "Browse the full collection of thoughtful crochet gifts, accessories, and home décor."}</p>
        </header>

        <div className="all-products-toolbar">
          <form className="catalog-search" role="search" onSubmit={submitSearch}>
            <label className="visually-hidden" htmlFor="catalogSearch">Search products</label>
            <input
              id="catalogSearch"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by product, category, or occasion"
            />
            {query && <button className="catalog-search-clear" type="button" onClick={clearSearch}>Clear</button>}
            <button className="catalog-search-submit" type="submit">Search</button>
          </form>
          <div className="all-products-filter">
            <label htmlFor="categoryFilter">Category</label>
            <select id="categoryFilter" value={selectedCategory} onChange={(event) => updateCategory(event.target.value as ShopCategory)}>
            {categoryOptions.map((category) => (
              <option key={category} value={category}>{category === "All" ? "All categories" : category}</option>
            ))}
            </select>
          </div>
        </div>

        <div className="all-products-categories" aria-label="Browse by category">
          {categoryOptions.map((category) => {
            const count = category === "All"
              ? products.length
              : category === "Bestsellers"
                ? bestsellerProducts.length
                : category === "Christmas"
                  ? seasonalProducts.length
                  : products.filter((product) => product.category === category).length;
            return (
              <button
                className={selectedCategory === category ? "category-chip selected" : "category-chip"}
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => updateCategory(category)}
              >
                {category === "All" ? "All" : category}<span>{count}</span>
              </button>
            );
          })}
        </div>

        <p className="all-products-results" aria-live="polite">
          Showing {filteredProducts.length} of {products.length} handmade pieces
        </p>

        <div className="all-products-grid">
          {filteredProducts.length === 0 ? (
            <p className="empty-search">No handmade pieces match your search. Try another name or category.</p>
          ) : (
            filteredProducts.map((product, index) => {
              const productSlides = getProductSlides(product);
              const currentSlideIndex = productImageIndexes[product.id] ?? 0;
              const currentSlide = productSlides[currentSlideIndex] ?? productSlides[0];
              const selectedVariant = product.variants?.[currentSlideIndex];
              const displayProduct: Product & { variantName?: string } = selectedVariant
                ? { ...product, name: selectedVariant.name, image: selectedVariant.image, variantName: selectedVariant.name }
                : product;

              return (
                <article className="product all-product" key={product.name}>
                  <Link className="all-product-card-link" href={`/product/${product.id}`} aria-label={`View ${displayProduct.name}`} />
                  {productSlides.length > 1 ? (
                    <div className="product-image-carousel">
                      {currentSlide.isVideo ? (
                        <video
                          src={currentSlide.src}
                          className="product-card-video"
                          controls
                          playsInline
                          muted
                        />
                      ) : (
                        <Image
                          src={currentSlide.src}
                          alt={displayProduct.name}
                          fill
                          sizes="(max-width: 600px) 94vw, (max-width: 900px) 46vw, 31vw"
                        />
                      )}
                      <button
                        className="product-image-arrow previous"
                        type="button"
                        aria-label={`Previous ${product.name} media`}
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          setProductImageIndexes((indexes) => ({
                            ...indexes,
                            [product.id]: ((indexes[product.id] ?? 0) - 1 + productSlides.length) % productSlides.length,
                          }));
                        }}
                      >
                        ‹
                      </button>
                      <button
                        className="product-image-arrow next"
                        type="button"
                        aria-label={`Next ${product.name} media`}
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          setProductImageIndexes((indexes) => ({
                            ...indexes,
                            [product.id]: ((indexes[product.id] ?? 0) + 1) % productSlides.length,
                          }));
                        }}
                      >
                        ›
                      </button>
                    </div>
                  ) : (
                    <Link className="product-card-image-link" href={`/product/${product.id}`} aria-label={`View ${product.name}`}>
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={800}
                        height={800}
                        loading={index === 0 ? "eager" : "lazy"}
                        sizes="(max-width: 600px) 94vw, (max-width: 900px) 46vw, 31vw"
                      />
                    </Link>
                  )}
                <div className="all-product-info">
                  <span className="product-category">{product.category}</span>
                  <h2><Link href={`/product/${product.id}`}>{displayProduct.name}</Link></h2>
                  <p className="all-product-description">{product.description}</p>
                  <strong>{product.price}</strong>
                  {(() => {
                    const cartProduct = displayProduct;
                    const item = cart.find((cartItem) => cartItem.id === product.id && cartItem.variantName === cartProduct.variantName);
                    if (product.bundleOptions && !item) {
                      const showBundleOptions = bundleOpenProduct === product.name;
                      return (
                        <>
                          <button
                            className="product-order"
                            type="button"
                            onClick={() => setBundleOpenProduct((current) => current === product.name ? null : product.name)}
                          >
                            🛒 &nbsp; Add to Cart
                          </button>
                          {showBundleOptions && (
                            <div className="product-bundle-options">
                              {product.bundleOptions.map((option) => (
                                <button
                                  key={`${product.name}-${option.label}`}
                                  className="product-bundle-option"
                                  onClick={() => {
                                    setBundleOpenProduct(null);
                                    changeQuantity(cartProduct, option.quantity);
                                  }}
                                  type="button"
                                >
                                  {option.label} · {option.price}
                                </button>
                              ))}
                            </div>
                          )}
                        </>
                      );
                    }
                    return item ? (
                      <div className="quantity-control product-quantity">
                        <button aria-label={`Remove one ${cartProduct.name}`} onClick={() => changeQuantity(cartProduct, -1)}>−</button>
                        <span>{item.quantity}</span>
                        <button aria-label={`Add one ${cartProduct.name}`} onClick={() => changeQuantity(cartProduct, 1)}>+</button>
                      </div>
                    ) : (
                      <button className="product-order" onClick={() => changeQuantity(cartProduct, 1)}>🛒 &nbsp; Add to Cart</button>
                    );
                  })()}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<main><div style={{ padding: "2rem", textAlign: "center" }}>Loading shop...</div></main>}>
      <ShopPageContent />
    </Suspense>
  );
}
