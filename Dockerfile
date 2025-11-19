#
# Build stage: bundle the Parcel app
#
FROM node:22-alpine AS build
WORKDIR /app

# Install dependencies based on the lockfile for reproducible builds
COPY package.json package-lock.json ./
RUN npm ci

# Copy source and build the production bundle
COPY . .
ENV NODE_ENV=production
RUN npm run build

#
# Final stage: serve static assets with nginx
#
FROM nginx:1.27-alpine

# Copy build artifacts from the previous stage
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
