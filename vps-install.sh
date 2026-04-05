#!/bin/bash

# OXCAR VPS Installation Script
# This script automates the deployment of OXCAR application on Ubuntu/Debian VPS

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration variables
APP_NAME="oxcar"
APP_DIR="/var/www/$APP_NAME"
DOMAIN=""
GIT_REPO="https://github.com/irisautoplus-cyber/oxcar.git"
INSTALL_POSTGRESQL=false
INSTALL_REDIS=false
INSTALL_SSL=false
CREATE_DEPLOY_USER=false

# Functions
print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}  OXCAR VPS Installation${NC}"
    echo -e "${BLUE}================================${NC}"
    echo ""
}

print_step() {
    echo -e "${GREEN}[STEP]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_root() {
    if [[ $EUID -ne 0 ]]; then
        print_error "This script must be run as root (sudo ./vps-install.sh)"
        exit 1
    fi
}

update_system() {
    print_step "Updating system packages..."
    apt update && apt upgrade -y
    apt install -y curl wget git software-properties-common apt-transport-https ca-certificates gnupg lsb-release
}

install_nodejs() {
    print_step "Installing Node.js 20..."
    # Add NodeSource repository
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt install -y nodejs

    # Verify installation
    node --version
    npm --version
}

install_nginx() {
    print_step "Installing and configuring Nginx..."
    apt install -y nginx

    # Enable and start nginx
    systemctl enable nginx
    systemctl start nginx
}

configure_firewall() {
    print_step "Configuring firewall (UFW)..."
    apt install -y ufw

    # Allow SSH, HTTP, HTTPS
    ufw allow ssh
    ufw allow 'Nginx Full'
    ufw --force enable
}

install_postgresql() {
    if [[ "$INSTALL_POSTGRESQL" == "true" ]]; then
        print_step "Installing PostgreSQL..."
        apt install -y postgresql postgresql-contrib

        # Start and enable PostgreSQL
        systemctl enable postgresql
        systemctl start postgresql

        print_warning "PostgreSQL installed. Remember to configure database and user."
    fi
}

install_redis() {
    if [[ "$INSTALL_REDIS" == "true" ]]; then
        print_step "Installing Redis..."
        apt install -y redis-server

        # Start and enable Redis
        systemctl enable redis-server
        systemctl start redis-server
    fi
}

create_app_directory() {
    print_step "Creating application directory..."
    mkdir -p $APP_DIR
    chown -R www-data:www-data $APP_DIR
}

clone_repository() {
    print_step "Cloning application repository..."
    cd $APP_DIR
    git clone $GIT_REPO .
    chown -R www-data:www-data .
}

install_dependencies() {
    print_step "Installing Node.js dependencies..."
    cd $APP_DIR
    npm ci
}

build_application() {
    print_step "Building the application..."
    cd $APP_DIR
    npm run build
}

create_env_file() {
    print_step "Creating production environment file..."
    cd $APP_DIR

    if [[ ! -f .env.production ]]; then
        cat > .env.production << EOF
# Base44 SDK (update with your actual keys)
BASE44_ANON_KEY=your_actual_anon_key
BASE44_SERVICE_ROLE_KEY=your_actual_service_role_key

# AI Services (already configured for free models)
OPENROUTER_API_KEY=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
GOOGLE_AI_API_KEY=AIzaSyByH5v1ph4GLSHbafjFOO2w4GdFzu9iTmY

# Database (if using local PostgreSQL)
DATABASE_URL=postgresql://username:password@localhost:5432/database_name

# Payment processors
STRIPE_SECRET_KEY=sk_live_your_stripe_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_key

# Email service
SMTP_PASSWORD=your_sendgrid_api_key

# Application settings
NODE_ENV=production
PORT=3000
EOF
        print_warning "Created .env.production template. Update with your actual values!"
    fi
}

configure_nginx() {
    print_step "Configuring Nginx..."

    # Create nginx configuration
    cat > /etc/nginx/sites-available/$APP_NAME << EOF
server {
    listen 80;
    server_name $DOMAIN www.$DOMAIN;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Root directory
    root $APP_DIR/dist;
    index index.html;

    # Handle client-side routing
    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # API proxy (if needed)
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    # Static assets caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Health check
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
EOF

    # Enable site
    ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/
    rm -f /etc/nginx/sites-enabled/default

    # Test configuration
    nginx -t

    # Reload nginx
    systemctl reload nginx
}

setup_ssl() {
    if [[ "$INSTALL_SSL" == "true" ]]; then
        print_step "Setting up SSL certificate with Let's Encrypt..."

        # Install certbot
        apt install -y certbot python3-certbot-nginx

        # Get SSL certificate
        certbot --nginx -d $DOMAIN -d www.$DOMAIN

        print_warning "SSL certificate installed. Certbot will auto-renew certificates."
    fi
}

create_deploy_user() {
    if [[ "$CREATE_DEPLOY_USER" == "true" ]]; then
        print_step "Creating deployment user..."

        # Create user
        useradd -m -s /bin/bash deploy
        usermod -aG www-data deploy

        # Setup SSH
        mkdir -p /home/deploy/.ssh
        chown deploy:deploy /home/deploy/.ssh
        chmod 700 /home/deploy/.ssh

        print_warning "Deployment user 'deploy' created. Add your SSH public key to /home/deploy/.ssh/authorized_keys"
    fi
}

setup_monitoring() {
    print_step "Setting up basic monitoring..."

    # Install htop for monitoring
    apt install -y htop

    # Setup log rotation
    cat > /etc/logrotate.d/$APP_NAME << EOF
$APP_DIR/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 www-data www-data
    postrotate
        systemctl reload nginx
    endscript
}
EOF
}

final_steps() {
    print_step "Installation completed!"

    echo ""
    echo -e "${GREEN}Next steps:${NC}"
    echo "1. Update environment variables in $APP_DIR/.env.production"
    echo "2. Configure Base44 keys and deploy functions"
    echo "3. Test your application at http://$DOMAIN"
    if [[ "$INSTALL_SSL" == "true" ]]; then
        echo "4. Your site is available at https://$DOMAIN"
    fi
    echo ""
    echo -e "${YELLOW}Useful commands:${NC}"
    echo "- View logs: tail -f /var/log/nginx/error.log"
    echo "- Restart nginx: systemctl reload nginx"
    echo "- Update app: cd $APP_DIR && git pull && npm ci && npm run build"
}

# Interactive prompts
get_user_input() {
    echo ""
    echo -e "${BLUE}Please provide the following information:${NC}"

    read -p "Domain name (e.g., yourdomain.com): " DOMAIN
    if [[ -z "$DOMAIN" ]]; then
        print_error "Domain name is required"
        exit 1
    fi

    read -p "Install PostgreSQL? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        INSTALL_POSTGRESQL=true
    fi

    read -p "Install Redis? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        INSTALL_REDIS=true
    fi

    read -p "Setup SSL certificate? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        INSTALL_SSL=true
    fi

    read -p "Create deployment user? (y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        CREATE_DEPLOY_USER=true
    fi
}

# Main execution
main() {
    print_header
    check_root

    get_user_input

    update_system
    install_nodejs
    install_nginx
    configure_firewall
    install_postgresql
    install_redis
    create_app_directory
    clone_repository
    install_dependencies
    build_application
    create_env_file
    configure_nginx
    setup_ssl
    create_deploy_user
    setup_monitoring

    final_steps
}

# Run main function
main "$@"