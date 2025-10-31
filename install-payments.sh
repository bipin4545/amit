#!/bin/bash

echo "🚀 Installing Payment Gateway Packages..."
echo ""

# Install Stripe
echo "📦 Installing Stripe..."
npm install @stripe/stripe-js

echo ""
echo "✅ Payment packages installed successfully!"
echo ""
echo "📝 Next steps:"
echo "1. Copy .env.example to .env.local"
echo "2. Add your payment gateway API keys"
echo "3. Restart your development server"
echo ""
echo "🔗 See PAYMENT_SETUP.md for detailed instructions"
