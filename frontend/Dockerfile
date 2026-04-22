FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Next.js inlines NEXT_PUBLIC_ vars at build time
ENV NEXT_PUBLIC_API_URL=http://localhost:4000/api
ENV NEXT_PUBLIC_CHAIN_ID=31337
ENV NEXT_PUBLIC_REWARD_TOKEN_ADDRESS=""
ENV NEXT_PUBLIC_MARKETPLACE_ADDRESS=""

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
