# Multi-Payment Gateway Integration Setup

This application supports **SegPay** as the primary payment gateway for global and regional payment processing.

## Supported Payment Methods

### 🎯 **SegPay** (Adult Content)
- 💳 Credit/Debit Cards
- 🏦 ACH Bank Transfers
- 💰 Alternative Payment Methods
- 🔒 Adult content specialized
- 🌐 Global support

## Package Installation

First, install the required payment gateway packages:

```bash
# SegPay SDK is loaded dynamically, no additional packages needed
```

### SegPay Setup

1. **Create SegPay Account**
   - Go to [SegPay Dashboard](https://www.segpay.com/)
   - Complete account verification (adult content focus)
   - Set up merchant account

2. **Get API Credentials**
   ```bash
   # API Key (from SegPay dashboard)
   SEGPAY_API_KEY=your_segpay_api_key

   # Secret Key (keep secure)
   SEGPAY_SECRET_KEY=your_segpay_secret_key
   ```

3. **Test Mode**
   - Use test credentials provided by SegPay
   - Test card: `4111111111111111`
   - Any future expiry date, any CVC

## Environment Configuration

Copy `.env.example` to `.env.local` and fill in your keys:

```env
# SegPay
SEGPAY_API_KEY=your_segpay_api_key
SEGPAY_SECRET_KEY=your_segpay_secret_key

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Production Deployment

### SegPay Webhooks
1. Configure webhook URL in SegPay Dashboard
2. Add endpoint: `https://yourdomain.com/api/webhooks/segpay`
3. Listen for: `transaction.completed`

## Code Structure

```
app/
├── api/
│   ├── payments/
│   │   ├── stripe/create-session/route.ts
│   │   ├── razorpay/create-order/route.ts
│   │   └── segpay/create-session/route.ts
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
3. **Completes SegPay payment** → Gateway processes
4. **Success redirect** → `/payment/success`
5. **Credits updated** → User gets new plan

## Supported Currencies

- **SegPay**: USD (primary), EUR, GBP

## Security Features

- ✅ **SSL Encryption** (SegPay)
- ✅ **Fraud Detection** (Built-in)
- ✅ **Secure Tokens** (No card data stored)
- ✅ **Adult Content Compliance** (SegPay specialized)

## Troubleshooting

### Common Issues

1. **SegPay payment failing**
   - Check `SEGPAY_API_KEY` and `SEGPAY_SECRET_KEY`
   - Verify SegPay dashboard credentials
   - Ensure adult content approval in SegPay account

### Debug Mode
```javascript
// Enable debug logging
console.log('Payment method:', paymentMethod);
console.log('Plan details:', planDetails);
console.log('User:', user);
```

## Production Checklist

- [ ] Replace test keys with live keys
- [ ] Configure webhooks for SegPay
- [ ] Test SegPay payment method
- [ ] Verify success/cancel redirects
- [ ] Test mobile responsiveness
- [ ] Enable SSL certificate
- [ ] Set up monitoring/alerts

---

**Current Status**: ✅ **Demo Mode** - All payment UIs work, but no real transactions.

**For live payments**: Add your gateway keys and uncomment production redirects! 🚀💳
