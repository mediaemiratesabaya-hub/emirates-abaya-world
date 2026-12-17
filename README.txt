EMIRATES ABAYA WORLD & BOUTIQUE — WHATSAPP ORDER + INVENTORY DEMO

CUSTOMER WEBSITE
- Open index.html.
- Browse a collection card to open that category.
- Select a product, choose a colour/option, and enter quantity.
- The selected product, option, quantity and price are composed into a WhatsApp message.
- A sold-out colour is labelled SOLD OUT and cannot be ordered.

ADMIN INVENTORY
- Open admin.html to manage the WhatsApp number, each product price, each colour/option and stock quantity.
- Use one line per option, such as: Black: 4 / Navy: 0 / Mocha: 2.
- Use 0 to show SOLD OUT. If every option is 0, the product is shown as sold out.
- Click Download inventory.js. Upload the downloaded file to the GitHub repository and replace assets/inventory.js.
- The customer website reads the published assets/inventory.js file.

IMPORTANT LIMITATION
This is a static GitHub Pages demo. The admin page is a local editing/export tool, not a secure production admin system. Browser changes do not automatically update the live site until the exported inventory.js is uploaded. It does not synchronise with in-store/POS sales or other devices in real time. For true shared stock between the physical shop and online customers, move inventory/orders to a shared database (for example Supabase/PostgreSQL) with authenticated admin access and connect both the website and shop workflow to that database.

WHATSAPP SETUP
- Set the shop WhatsApp number in admin.html.
- Include country code and digits only. Example format: 91XXXXXXXXXX.
- Download inventory.js and publish it in assets/.
- Test an order on the deployed site before advertising.

DEMO STOCK
All initial prices and colour quantities are demo values. Replace them with accurate live prices and quantities before launch.

FILES
- index.html: customer website
- admin.html: local inventory manager/exporter
- assets/site.css: storefront styling and order modal
- assets/catalog.js: categories and product catalogue
- assets/inventory.js: published prices, options, colour-wise stock and WhatsApp number
- assets/app.js: collection navigation, stock labels and WhatsApp ordering
- assets/admin.js: admin editor and inventory export

GITHUB PAGES
Extract the ZIP and upload index.html, admin.html, README.txt and the complete assets folder to the repository root.


WHATSAPP ORDER NUMBER
The shop WhatsApp number is preconfigured as 9747793804 (international format, digits only). Customer order buttons and the contact links open WhatsApp with this number. You can change it in admin.html; after changing it, download inventory.js and replace assets/inventory.js in your published site.
