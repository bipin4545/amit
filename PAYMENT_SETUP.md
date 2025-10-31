# Multi-Payment Gateway Integration Setup

This application supports **three major payment gateways**: Stripe, PayPal, and Razorpay for global and regional payment processing.

## Supported Payment Methods

### 🌍 **Stripe** (Global)
- 💳 Credit/Debit Cards (Visa, Mastercard, American Express)
- 💰 Digital Wallets (Apple Pay, Google Pay)
- 🌐 135+ countries supported
- 🔒 PCI DSS compliant

### 💰 **PayPal** (Global)
- 🏦 PayPal accounts
- 💳 Credit/Debit Cards
- 🔄 Express Checkout
- 🛡️ Buyer Protection

### 🇮🇳 **Razorpay** (India)
- 📱 UPI payments
- 🏦 Net Banking
- 💳 Credit/Debit Cards
- 📊 Real-time analytics

## Package Installation

First, install the required payment gateway packages:

```bash
# Install Stripe
npm install @stripe/stripe-js

# Note: PayPal and Razorpay SDKs are loaded dynamically
# No additional packages needed for PayPal or Razorpay
```

### 1. Stripe Setup

1. **Create Stripe Account**
   - Go to [Stripe Dashboard](https://dashboard.stripe.com/)
   - Complete account verification

2. **Get API Keys**
   ```bash
   # Publishable Key (safe for frontend)
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

   # Secret Key (server-side only)
   STRIPE_SECRET_KEY=sk_test_...

   # Webhook Secret (for production)
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

3. **Test Mode**
   - Use test card: `4242 4242 4242 4242`
   - Any future expiry date
   - Any CVC (123)

### 2. PayPal Setup

1. **Create PayPal Business Account**
   - Go to [PayPal Developer](https://developer.paypal.com/)
   - Create REST API app

2. **Get Credentials**
   ```bash
   PAYPAL_CLIENT_ID=your_paypal_client_id
   PAYPAL_CLIENT_SECRET=your_paypal_client_secret
   ```

3. **Sandbox Testing**
   - Use sandbox accounts for testing
   - Test buyer: `buyer@example.com`
   - Test seller: Your business account

### 3. Razorpay Setup

1. **Create Razorpay Account**
   - Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
   - Complete KYC verification

2. **Get API Keys**
   ```bash
   RAZORPAY_KEY_ID=rzp_test_...
   RAZORPAY_KEY_SECRET=your_secret_key
   ```

3. **Test Mode**
   - Use test cards/UPI IDs
   - Test UPI: `success@razorpay`

## Environment Configuration

Copy `.env.example` to `.env.local` and fill in your keys:

```env
# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_secret

# PayPal
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret

# Razorpay
RAZORPAY_KEY_ID=rzp_test_your_key
RAZORPAY_KEY_SECRET=your_secret_key

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Production Deployment

### Stripe Webhooks
1. In Stripe Dashboard → "Developers" → "Webhooks"
2. Add endpoint: `https://yourdomain.com/api/webhooks/stripe`
3. Select events: `checkout.session.completed`

### PayPal Webhooks
1. Configure webhook URL in PayPal Dashboard
2. Listen for: `PAYMENT.CAPTURE.COMPLETED`

### Razorpay Webhooks
1. Configure webhook URL in Razorpay Dashboard
2. Listen for: `payment.captured`

## Code Structure

```
app/
├── api/
│   ├── payments/
│   │   ├── stripe/create-session/route.ts
│   │   └── razorpay/create-order/route.ts
│   └── webhooks/
│       ├── stripe/route.ts
│       └── razorpay/route.ts
├── checkout/page.tsx          # Unified checkout
├── payment/
│   ├── success/page.tsx       # Success page
│   └── cancel/page.tsx        # Cancel page
└── lib/
    └── payment.ts             # Payment manager
```

## Testing Payment Flow

### Demo Mode (Current)
- All payments are simulated
- No real money transactions
- Success pages still work

### Live Mode
1. Replace test keys with live keys
2. Uncomment real payment redirects
3. Test with small amounts first
4. Verify webhook handling

## Payment Flow

1. **User selects plan** → Clicks "Purchase"
2. **Redirects to checkout** → `/checkout?plan=plus`
3. **Chooses payment method** → Stripe/PayPal/Razorpay
4. **Completes payment** → Gateway processes
5. **Success redirect** → `/payment/success`
6. **Credits updated** → User gets new plan

## Supported Currencies

- **Stripe**: USD, EUR, GBP, and 135+ currencies
- **PayPal**: 25+ currencies
- **Razorpay**: INR (₹)

## Security Features

- ✅ **PCI DSS Compliance** (Stripe)
- ✅ **SSL Encryption** (All gateways)
- ✅ **Fraud Detection** (Built-in)
- ✅ **Secure Tokens** (No card data stored)

## Troubleshooting

### Common Issues

1. **Module not found: @stripe/stripe-js**
   ```bash
   # Install the missing package
   npm install @stripe/stripe-js
   ```

2. **Stripe not loading**
   - Check `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - Verify key format

3. **PayPal buttons not showing**
   - Check `PAYPAL_CLIENT_ID`
   - Verify script loading

4. **Razorpay checkout failing**
   - Check `RAZORPAY_KEY_ID`
   - Verify Razorpay dashboard settings

### Debug Mode
```javascript
// Enable debug logging
console.log('Payment method:', paymentMethod);
console.log('Plan details:', planDetails);
console.log('User:', user);
```

## Production Checklist

- [ ] Replace test keys with live keys
- [ ] Configure webhooks for all gateways
- [ ] Test all payment methods
- [ ] Verify success/cancel redirects
- [ ] Test mobile responsiveness
- [ ] Enable SSL certificate
- [ ] Set up monitoring/alerts

---

**Current Status**: ✅ **Demo Mode** - All payment UIs work, but no real transactions.

**For live payments**: Add your gateway keys and uncomment production redirects! 🚀💳
