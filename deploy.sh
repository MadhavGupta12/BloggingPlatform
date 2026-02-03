#!/bin/bash

echo "🚀 Blogging Platform Deployment Script"
echo "======================================"
echo ""

# Check if Git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Prerequisites check passed!"
echo ""

# Get MongoDB URI
echo "📝 MongoDB Setup"
echo "---------------"
read -p "Enter your MongoDB Atlas connection string (or press Enter to use local): " MONGODB_URI

if [ -z "$MONGODB_URI" ]; then
    MONGODB_URI="mongodb://localhost:27017/bloggingPlatform"
    echo "Using local MongoDB: $MONGODB_URI"
else
    echo "Using MongoDB Atlas: ${MONGODB_URI:0:50}..."
fi
echo ""

# Get JWT Secret
echo "🔐 Security Setup"
echo "-----------------"
read -p "Enter your JWT secret (or press Enter to generate one): " JWT_SECRET

if [ -z "$JWT_SECRET" ]; then
    JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
    echo "Generated JWT secret: $JWT_SECRET"
else
    echo "Using provided JWT secret"
fi
echo ""

# Create .env file
echo "📄 Creating .env file..."
cat > .env << EOF
MONGODB_URI=$MONGODB_URI
JWT_SECRET=$JWT_SECRET
NODE_ENV=production
PORT=3000
EOF
echo "✅ .env file created!"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo "✅ Dependencies installed!"
echo ""

# Test the application locally
echo "🧪 Testing application locally..."
timeout 10 npm start &
LOCAL_PID=$!
sleep 5

if kill -0 $LOCAL_PID 2>/dev/null; then
    echo "✅ Application is running locally!"
    kill $LOCAL_PID 2>/dev/null
    wait $LOCAL_PID 2>/dev/null
else
    echo "❌ Application failed to start locally. Check the logs above."
    exit 1
fi
echo ""

echo "🎉 Deployment preparation complete!"
echo ""
echo "📋 Next Steps:"
echo "------------"
echo "1. 🚀 Deploy to Render.com:"
echo "   - Go to https://dashboard.render.com"
echo "   - Click 'New+' → 'Web Service'"
echo "   - Connect your GitHub repository"
echo "   - Add environment variables from .env file"
echo "   - Click 'Deploy'"
echo ""
echo "2. 🟠 Deploy to Railway.app:"
echo "   - Go to https://railway.app"
echo "   - Click 'New Project' → 'Deploy from GitHub'"
echo "   - Connect your repository"
echo "   - Add environment variables"
echo "   - Deploy automatically"
echo ""
echo "3. 📝 Your .env file has been created with:"
echo "   - MongoDB URI: ${MONGODB_URI:0:50}..."
echo "   - JWT Secret: ${JWT_SECRET:0:20}..."
echo ""
echo "✅ Your application is ready for deployment!"

exit 0