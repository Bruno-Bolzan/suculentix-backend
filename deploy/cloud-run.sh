#!/usr/bin/env bash
set -euo pipefail
# Requer: gcloud configurado e projeto ativo
SERVICE_NAME=${SERVICE_NAME:-suculentix-api}
REGION=${REGION:-southamerica-east1}
gcloud builds submit --tag gcr.io/$(gcloud config get-value project)/$SERVICE_NAME
gcloud run deploy $SERVICE_NAME --image gcr.io/$(gcloud config get-value project)/$SERVICE_NAME --region $REGION --platform managed --allow-unauthenticated --set-env-vars DATABASE_URL=$DATABASE_URL,JWT_SECRET=$JWT_SECRET,SHOPIFY_API_SECRET=$SHOPIFY_API_SECRET,ADMIN_KEY=$ADMIN_KEY,PORT=8080
