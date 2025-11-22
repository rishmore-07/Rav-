# StockMaster - Inventory Management System

A modern, full-featured Inventory Management System built with Next.js, TypeScript, Tailwind CSS, and Firebase. StockMaster digitizes and streamlines all stock-related operations within a business.

## Features

### Authentication
- User signup with validation (Login ID: 6-12 characters, unique)
- Login with Login ID or Email
- Password reset via OTP
- Secure authentication flow

### Dashboard
- Real-time KPI overview:
  - Total Products in Stock
  - Low Stock / Out of Stock Items
  - Pending Receipts
  - Pending Deliveries
- Quick actions for common tasks
- Clean, modern UI

### Product Management
- Create and manage products
- SKU/Code tracking
- Category management
- Stock availability per location
- Low stock alerts

### Receipts (Incoming Stock)
- Create receipts for incoming goods
- Draft → Ready → Done workflow
- Automatic stock updates on validation
- Product quantity tracking
- Schedule date management

### Delivery Orders (Outgoing Stock)
- Create delivery orders for outgoing stock
- Draft → Waiting → Ready → Done workflow
- Stock availability checking
- Low stock alerts (products marked in red)
- Automatic stock deduction on completion

### Move History
- Complete history of all inventory movements
- Filter by type (IN/OUT/TRANSFER)
- List and Kanban views
- Color-coded movement types (Green for IN, Red for OUT)

### Warehouse & Location Management
- Create and manage warehouses
- Add multiple locations per warehouse
- Short codes for easy reference
- Address management

### Additional Features
- Responsive design (mobile, tablet, desktop)
- Dark mode theme
- Smooth animations and transitions
- Search and filtering capabilities
- Real-time data updates

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Backend**: Firebase (Authentication + Firestore)
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Firebase project set up

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd odoo
```

2. Install dependencies:
```bash
npm install
```

3. Set up Firebase:
   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Create a Firestore database
   - Get your Firebase configuration

4. Create environment variables:
   - Create a `.env.local` file in the root directory
   - Add your Firebase configuration:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-storage-bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

5. Set up Firestore Security Rules:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

6. Run the development server:
```bash
npm run dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
odoo/
├── app/                    # Next.js App Router pages
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Dashboard page
│   ├── products/          # Product management
│   ├── operations/        # Receipts and Deliveries
│   ├── move-history/      # Move history page
│   ├── warehouses/        # Warehouse management
│   └── settings/          # Settings page
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   └── layout/           # Layout components
├── lib/                  # Utility functions and Firebase config
│   └── firebase/         # Firebase services
├── types/                # TypeScript type definitions
└── public/               # Static assets
```

## Usage

### Creating Your First Warehouse
1. Navigate to **Warehouses** from the sidebar
2. Click **New Warehouse**
3. Fill in name, short code, and address
4. Click **Create Warehouse**

### Adding Products
1. Go to **Products** from the sidebar
2. Click **New Product**
3. Enter product details (Name, SKU, Category, Unit of Measure)
4. Click **Create Product**

### Receiving Stock
1. Navigate to **Operations** → **Receipts**
2. Click **NEW**
3. Fill in receipt details (From, To Location, Schedule Date)
4. Add products with quantities
5. Click **Create Receipt**
6. Click **Validate** to move from Draft → Ready → Done
7. Stock automatically updates when receipt is marked as Done

### Delivering Stock
1. Navigate to **Operations** → **Deliveries**
2. Click **NEW**
3. Fill in delivery details (From Location, To, Delivery Address)
4. Add products (system checks stock availability)
5. Low stock items will be highlighted in red
6. Click **Create Delivery**
7. Validate through the workflow to complete delivery

## Development

### Building for Production

```bash
npm run build
npm start
```

### Code Style

- TypeScript for type safety
- ESLint for code quality
- Prettier (recommended) for formatting

## Features in Development

- Internal Transfers
- Inventory Adjustments
- Advanced reporting and analytics
- Multi-warehouse stock transfers
- Barcode scanning support

## License

This project is licensed under the MIT License.

## Support

For issues or questions, please open an issue in the repository.

---

Built with ❤️ using Next.js and Firebase
