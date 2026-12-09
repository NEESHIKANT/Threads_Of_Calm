# Threads of Calm

A Next.js storefront and brand website for handcrafted lifestyle products.

## Local development

```bash
npm install
npm run dev
```

Then open http://localhost:3000 in your browser.

## Production build

```bash
npm run build
npm run start
```

## Deploy to GitHub + Vercel

1. Create a GitHub repository.
2. Push this project to GitHub.
3. Go to Vercel and import the repo.
4. Vercel will detect the Next.js app automatically.
5. Deploy.

## Record WhatsApp checkout attempts in Google Sheets

The cart optionally asks for the customer's name, then records it with the checkout when they click **Place order on WhatsApp**. This records a checkout attempt, not confirmation that the customer sent the WhatsApp message or completed the purchase. If provided, the name is included in the prefilled WhatsApp message.

1. Open the order spreadsheet and select **Extensions → Apps Script**.
2. Replace the editor contents with [`google-apps-script/Code.gs`](./google-apps-script/Code.gs), then save the project.
3. In Apps Script, open **Project Settings → Script Properties → Add script property**. Set the property name to `WEBHOOK_SECRET` and its value to a long random secret. Use the same value only in the website's server-side environment variables.
4. Select **Deploy → New deployment → Web app**. Choose **Execute as: Me** and **Who has access: Anyone**, authorize it, and deploy. Copy the web app URL ending in `/exec`.
5. Add these environment variables to the website's local `.env.local` and hosting provider (for Vercel, **Project Settings → Environment Variables**):
   - `GOOGLE_SHEETS_WEB_APP_URL`: the deployed Apps Script `/exec` URL.
   - `GOOGLE_SHEETS_WEBHOOK_SECRET`: the exact same secret from step 3.
   Use [`.env.example`](./.env.example) as a template. Never put the secret in client-side code or commit it.
6. If updating an existing Apps Script deployment, go to **Deploy → Manage deployments**, click the pencil icon, select **New version**, and deploy the update.
7. Restart/redeploy the website. The first sheet tab must have the headers `Date/time`, `Name`, `Items`, `Subtotal`, `Shipping`, `Total`, `Status` in its first row. After the next order is recorded, the script changes the `Total` header cell to a live `Total = ₹...` sum and recognizes that heading for future orders. If the tab already has the previous headers, the script inserts the `Name` column after `Date/time` without removing the existing order data. If the tab is empty, it adds all headers automatically.

## Project structure

- `app/` - main website pages and UI
- `public/` - static assets
- `product_images/` - image assets used by the project
- `package.json` - project scripts and dependencies

## Notes

This project is ready to be uploaded to GitHub and connected to Vercel for public hosting.

## Remove the Christmas theme after Christmas

The quickest way to restore the normal website is to change the seasonal switch in [`app/christmas-config.ts`](./app/christmas-config.ts):

```ts
export const CHRISTMAS_ENABLED = false;
```

This removes the Christmas homepage feature and the global snow/sleigh animations. It does not remove the seasonal source blocks.

### Add Christmas products

Add products to [`app/data/products/seasonal.ts`](./app/data/products/seasonal.ts). Each entry follows the regular [`Product` type](./app/data/products/types.ts). Give every product a unique `id`, choose one of the existing product categories, and put its image in [`public/product_images/seasonal/`](./public/product_images/seasonal/), using a matching path such as `/product_images/seasonal/Christmas Tree Decor.png`. Products added to this file automatically appear in the Christmas homepage section and the `/shop?category=Christmas` category. They are also registered in the main product catalog so product detail pages and checkout can find them.

To permanently remove the Christmas code, delete or comment out these marked blocks:

1. [`app/christmas-config.ts`](./app/christmas-config.ts)
   - Delete the whole file after removing its imports and switch from the homepage, shop, and layout files.
2. [`app/data/products/seasonal.ts`](./app/data/products/seasonal.ts)
   - Remove its import from `app/data/products.ts`, `app/page.tsx`, and `app/shop/page.tsx`, then delete the file.
3. [`app/page.tsx`](./app/page.tsx)
   - Remove the import of `CHRISTMAS_ENABLED`.
   - Remove the import of `seasonalProducts`.
   - Remove the block from `// CHRISTMAS SECTION START` to `// CHRISTMAS SECTION END`.
   - Remove the JSX block from `{/* CHRISTMAS SECTION START */}` to `{/* CHRISTMAS SECTION END */}`.
   - Remove the conditional Christmas link from the Categories dropdown.
4. [`app/shop/page.tsx`](./app/shop/page.tsx)
   - Remove the `CHRISTMAS_ENABLED` and `seasonalProducts` imports.
   - Remove `"Christmas"` from the shop category type and category options.
   - Remove the Christmas product filtering and Christmas-specific heading/count branches.
   - Remove the conditional Christmas link from the shop Categories dropdown.
5. [`app/data/products.ts`](./app/data/products.ts)
   - Remove the import and spread of `seasonalProducts`.
   - Remove the `CHRISTMAS_ENABLED` import after the seasonal spread is removed.
6. [`app/layout.tsx`](./app/layout.tsx)
   - Remove the `CHRISTMAS_ENABLED` import.
   - Remove the block from `{/* CHRISTMAS ANIMATIONS START */}` to `{/* CHRISTMAS ANIMATIONS END */}`.
   - If the sleigh is no longer used anywhere else, remove `import ChristmasSleigh from "./components/ChristmasSleigh";`.
7. [`app/globals.css`](./app/globals.css)
   - Remove the CSS block between `/* CHRISTMAS ANIMATION STYLES START */` and `/* CHRISTMAS ANIMATION STYLES END */`.
   - Remove the desktop homepage block between `/* CHRISTMAS HOMEPAGE STYLES START */` and `/* CHRISTMAS HOMEPAGE STYLES END */`.
   - Remove the mobile block between `/* CHRISTMAS MOBILE STYLES START */` and `/* CHRISTMAS MOBILE STYLES END */`.
8. [`app/components/ChristmasSleigh.tsx`](./app/components/ChristmasSleigh.tsx)
   - Delete this file after removing the `ChristmasSleigh` import and conditional animation block from `app/layout.tsx`.

git add .
git commit -m " product addiotion and top bar rectificcations"
git push origin main