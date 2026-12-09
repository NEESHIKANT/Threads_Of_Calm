"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { products, type Product, type ProductCategory } from "./data/products";
import { seasonalProducts } from "./data/products/seasonal";
import { bestsellerProducts } from "./data/products/bestsellers";
import bulkOrders from "../product_images/Bulk Orders Bigger Savings.png";
import handmadeLove from "../product_images/Handmade with Love.png";
import favouriteColours from "../product_images/Made in your favourite Colours.png";
import panIndiaShipping from "../product_images/Pan India Shipping.png";
import perfectForGifting from "../product_images/Perfect for gifting.png";
import { CHRISTMAS_ENABLED } from "./christmas-config";

type CartItem = Product & { quantity: number };

const collectionCategories = products.reduce<Array<{ name: ProductCategory; image: string; count: number }>>((categories, product) => {
	const category = categories.find((item) => item.name === product.category);
	if (category) {
		category.count += 1;
	} else {
		categories.push({ name: product.category, image: product.image, count: 1 });
	}
	return categories;
}, []);

// CHRISTMAS SECTION START
const christmasGifts = seasonalProducts.slice(0, 4);
// CHRISTMAS SECTION END

export default function Home() {
	const router = useRouter();
	const [cart, setCart] = useState<CartItem[]>([]);
	const [hasHydratedCart, setHasHydratedCart] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);
	const [query, setQuery] = useState("");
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
					return currentProduct ? { ...item, ...currentProduct } : item;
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
	const cartCount = cart.reduce((count, item) => count + item.quantity, 0);
	const scrollCategories = (direction: "previous" | "next") => {
		const categoryGrid = document.getElementById("collection-categories");
		if (!categoryGrid) return;
		categoryGrid.scrollBy({
			left: categoryGrid.clientWidth * (direction === "next" ? 1 : -1) * 0.8,
			behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
		});
	};
	const scrollBestsellers = (direction: "previous" | "next") => {
		const bestsellerGrid = document.getElementById("bestseller-products");
		if (!bestsellerGrid) return;
		bestsellerGrid.scrollBy({
			left: bestsellerGrid.clientWidth * (direction === "next" ? 1 : -1) * 0.8,
			behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
		});
	};

	const inquiryMessage = encodeURIComponent("Hi Sandhya, I want to know more about your products and pricing. Can you please help me?");

	return (
		<main>
			<nav className="nav home-nav" ref={navRef}>
				<a className="brand" href="/"><img src="/logo.png" alt="Threads of Calm logo" /></a>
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
					<a className="active" href="/" onClick={() => setMobileMenuOpen(false)}>Home</a>
					<a href="/shop" onClick={() => setMobileMenuOpen(false)}>Shop</a>
					<a href="/about" onClick={() => setMobileMenuOpen(false)}>About Us</a>
					<div className="nav-dropdown" onMouseLeave={(event) => {
						const menu = event.currentTarget.querySelector<HTMLDivElement>(".category-menu");
						if (menu) menu.scrollTop = 0;
					}}>
						<a className="category-trigger" href="/shop" aria-haspopup="true" onClick={() => setMobileMenuOpen(false)}>Categories <span aria-hidden="true">⌄</span></a>
						<div className="category-menu">
							<a href="/shop?category=Bestsellers" onClick={() => setMobileMenuOpen(false)}>Bestsellers <small>Our most-loved handmade pieces</small></a>
							{CHRISTMAS_ENABLED && <a href="/shop?category=Christmas" onClick={() => setMobileMenuOpen(false)}>Christmas <small>Handmade gifts for festive celebrations</small></a>}
							<a href="/shop?category=Home%20D%C3%A9cor" onClick={() => setMobileMenuOpen(false)}>Home Décor <small>Wall hangings & crochet pots</small></a>
							<a href="/shop?category=Bag%20Charms" onClick={() => setMobileMenuOpen(false)}>Bag Charms <small>Little handmade accessories</small></a>
							<a href="/shop?category=Fridge%20Magnets" onClick={() => setMobileMenuOpen(false)}>Fridge Magnets <small>Cheerful handmade keepsakes</small></a>
							<a href="/shop?category=Key%20Chains" onClick={() => setMobileMenuOpen(false)}>Key Chains <small>Bright daily carry accessories</small></a>
							<a href="/shop?category=Car%20Charms" onClick={() => setMobileMenuOpen(false)}>Car Charms <small>Bright accessories for your ride</small></a>
							<a href="/shop?category=Pet%20Products" onClick={() => setMobileMenuOpen(false)}>Pet Products <small>Cozy handmade pieces for pets</small></a>
							<a href="/shop?category=Earrings" onClick={() => setMobileMenuOpen(false)}>Earrings <small>Lightweight crochet accessories</small></a>
							<a href="/shop?category=Bookmarks" onClick={() => setMobileMenuOpen(false)}>Bookmarks <small>Pretty little reading companions</small></a>
							<a href="/shop?category=Accessories" onClick={() => setMobileMenuOpen(false)}>Accessories <small>Handmade crochet extras</small></a>
							<a href="/shop?category=Winter%20Collection" onClick={() => setMobileMenuOpen(false)}>Winter Collection <small>Cozy handmade pieces for the season</small></a>
						</div>
					</div>
					<a href="/#contact" onClick={() => setMobileMenuOpen(false)}>Contact</a>
				</div>
				<div className="actions">
					{searchOpen && <form className="nav-search" onSubmit={(event) => { event.preventDefault(); const params = new URLSearchParams(); if (query.trim()) params.set("q", query.trim()); router.push(`/shop${params.size ? `?${params.toString()}` : ""}`); }}><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search all products..." aria-label="Search all products"/><button type="button" aria-label="Close search" onClick={() => { setQuery(""); setSearchOpen(false); }}>×</button></form>}
					<button aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen((open) => !open)}>⌕</button>
					<a className="cart" href="/cart" aria-label={`View cart, ${cartCount} items`}>🛒<b>{cartCount}</b></a>
					<a className="whatsapp" href={`https://wa.me/9040710818?text=${inquiryMessage}`} aria-label="Contact us about custom orders">◉ &nbsp; Custom Orders</a>
				</div>
			</nav>

			<section className="hero" id="home"><div className="hero-copy"><p className="eyebrow">HANDCRAFTED CROCHET CREATIONS</p><h1>Handmade<br />Things for a<br /><em>Happier Everyday</em> <span>〰</span></h1><p className="intro">Crochet gifts, décor and accessories<br />made with love, one stitch at a time.</p><a className="shop-btn" href="#collection">Shop Our Collection &nbsp; →</a><div className="promises"><span className="promise-item"><img src={handmadeLove.src} alt="Handmade with Love" /><small>Handmade<br />with Love</small></span><span className="promise-item"><img src={perfectForGifting.src} alt="Perfect for gifting" /><small>Perfect<br />for Gifting</small></span><span className="promise-item"><img src={panIndiaShipping.src} alt="Pan India Shipping" /><small>Pan India<br />Shipping</small></span><span className="promise-item"><img src={favouriteColours.src} alt="Made in your favourite Colours" /><small>Made in Your <br />Favourite Colours!</small></span><span className="promise-item"><img src={bulkOrders.src} alt="Bulk Orders Bigger Savings" /><small>Bulk Orders,<br />Bigger Savings!</small></span></div></div><div className="hero-photo leaves-photo"><img src="/product_images/banner.png" alt="Threads of Calm crochet banner" /></div></section>

						{/* CHRISTMAS SECTION START */}
						{CHRISTMAS_ENABLED && (
						<section className="christmas-section" aria-labelledby="christmas-heading">
							<div className="christmas-copy">
								<p className="christmas-eyebrow">Christmas 2026</p>
								<h2 id="christmas-heading">Wrap joy in every stitch <span>✦</span></h2>
								<p>Thoughtful handmade gifts for stockings, Secret Santa and cosy celebrations.</p>
								<a href="/shop?category=Christmas" className="christmas-cta">Shop Christmas Gifts <span aria-hidden="true">→</span></a>
							</div>
							<div className="christmas-gift-grid">
								{christmasGifts.map((product) => (
									<a className="christmas-gift-card" href={`/product/${product.id}`} key={product.id}>
										<span className="christmas-gift-image">
											<img src={product.image} alt={product.name} loading="lazy" />
										</span>
										<span className="christmas-gift-info">
											<strong>{product.name}</strong>
											<small>{product.price}</small>
										</span>
									</a>
								))}
							</div>
						</section>
						)}
						{/* CHRISTMAS SECTION END */}

						<section className="collection" id="collection">
							<div className="section-heading">
								<div>
									<h2>Our Collection <span>〰</span></h2>
									<p>Thoughtfully handcrafted crochet products, perfect for gifting and everyday joy.</p>
								</div>
							</div>
							<div className="collection-category-carousel">
								<div className="collection-category-grid" id="collection-categories">
									{collectionCategories.map((category) => (
										<a className="collection-category-card" href={`/shop?category=${encodeURIComponent(category.name)}`} key={category.name}>
											<span className="collection-category-image">
												<img src={category.image} alt="" loading="lazy" />
											</span>
											<span className="collection-category-info">
												<strong>{category.name}</strong>
												<small>{category.count} handmade {category.count === 1 ? "piece" : "pieces"}</small>
											</span>
										</a>
									))}
									<a className="collection-category-card collection-category-all" href="/shop">
										<span className="collection-category-all-icon" aria-hidden="true">✿</span>
										<span className="collection-category-info">
											<strong>View All Products</strong>
											<small>Discover every handmade piece</small>
										</span>
										<span className="collection-category-arrow" aria-hidden="true">→</span>
									</a>
								</div>
								<div className="collection-slider-controls" aria-label="Category carousel controls">
									<button type="button" aria-label="Previous categories" aria-controls="collection-categories" onClick={() => scrollCategories("previous")}>←</button>
									<button type="button" aria-label="Next categories" aria-controls="collection-categories" onClick={() => scrollCategories("next")}>→</button>
								</div>
							</div>
						</section>

						<section className="bestsellers-section" aria-labelledby="bestsellers-heading">
							<div className="section-heading">
								<div>
									<h2 id="bestsellers-heading">Bestsellers <span>〰</span></h2>
									<p>Our most-loved handmade pieces, chosen just for you.</p>
								</div>
							</div>
							<div className="bestseller-carousel">
								<div className="bestseller-grid" id="bestseller-products">
									{bestsellerProducts.map((product) => (
										<a className="bestseller-card" href={`/product/${product.id}`} key={product.id}>
											<span className="bestseller-card-image">
												<img src={product.image} alt="" loading="lazy" />
											</span>
											<span className="bestseller-card-info">
												<strong>{product.name}</strong>
												<small>{product.price}</small>
											</span>
										</a>
									))}
									<a className="bestseller-card bestseller-view-all" href="/shop?category=Bestsellers">
										<span className="bestseller-view-all-icon" aria-hidden="true">✿</span>
										<span className="bestseller-card-info">
											<strong>View All Best Sellers</strong>
											<small>Explore all our customer favourites</small>
										</span>
									</a>
								</div>
								<div className="bestseller-slider-controls" aria-label="Bestsellers carousel controls">
									<button type="button" aria-label="Previous bestsellers" aria-controls="bestseller-products" onClick={() => scrollBestsellers("previous")}>←</button>
									<button type="button" aria-label="Next bestsellers" aria-controls="bestseller-products" onClick={() => scrollBestsellers("next")}>→</button>
								</div>
							</div>
						</section>

			<section className="contact-section" id="contact">
				<p className="eyebrow">WE’D LOVE TO HEAR FROM YOU</p>
				<h2>Get in touch <span>〰</span></h2>
				<div className="contact-options">
					<a aria-label="Email Threads of Calm" href="https://mail.google.com/mail/?view=cm&fs=1&to=threadsofcalm1%40gmail.com" target="_blank" rel="noreferrer"><span className="contact-icon email-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3.5 5.5h17v13h-17z"/><path d="m4 7 8 6 8-6"/></svg></span><small>Email</small><strong className="contact-email">threadsofcalm1@gmail.com</strong></a>
					<a href="tel:+919040710818"><span className="contact-icon phone-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7.1 3.8 9.8 7l-1.9 2.1a15.2 15.2 0 0 0 7 7l2.1-1.9 3.2 2.7-.9 3.4c-.2.7-.9 1.2-1.7 1.1C9.3 20.3 3.7 14.7 2.6 6.4c-.1-.8.4-1.5 1.1-1.7z"/></svg></span><small>Phone / WhatsApp</small><strong>+91 90407 10818</strong></a>
					<a href="https://www.instagram.com/my_threads_of_calm?stkn=MTR3dHVqanI5bnNqdA==" target="_blank" rel="noreferrer"><span className="social-icon instagram-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><defs><linearGradient id="instagram-gradient" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stopColor="#ffb900"/><stop offset="48%" stopColor="#ff0169"/><stop offset="100%" stopColor="#7638fa"/></linearGradient></defs><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="url(#instagram-gradient)" strokeWidth="2.4"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="url(#instagram-gradient)" strokeWidth="2.2"/><circle cx="17.6" cy="6.7" r="1.35" fill="#ff3864"/></svg></span><small>Instagram</small><strong>@my_threads_of_calm</strong></a>
					<a href="https://www.facebook.com/" target="_blank" rel="noreferrer"><span className="social-icon facebook-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5H17V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.5v3.2h2.8V21h3.2Z" fill="currentColor"/></svg></span><small>Facebook</small><strong>www.facebook.com</strong></a>
				</div>
			</section>
		</main>
	);
}