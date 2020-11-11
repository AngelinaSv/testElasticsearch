FROM node:stretch-slim

WORKDIR /app
COPY package.json /app/package.json

RUN npm install

COPY bin /app/bin
COPY app /app/app
COPY .env /app/.env

EXPOSE 3000

CMD ["node", "bin/www"]
