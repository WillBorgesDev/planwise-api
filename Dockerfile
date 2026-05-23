FROM node:lts-alpine3.21 AS local

RUN apk --no-cache add postgresql-client

ARG NODE_ENV=local
ENV NODE_ENV=${NODE_ENV}

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install glob rimraf && \
    npm install && \
    npm cache clean --force

COPY . .

RUN npm run build

#################### DEVELOP IMAGE ##############################

FROM node:22-alpine3.20 AS develop

RUN apk --update add postgresql-client curl bash sudo

ARG NODE_ENV=dev

ENV NODE_ENV=${NODE_ENV}

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install --production

COPY . .

COPY --from=local /usr/src/app/dist ./dist

RUN npm install -g pm2

CMD ["pm2-runtime", "start", "pm2.json", "--env", "dev"]

#################### PRODUCTION IMAGE ##############################

FROM node:22-alpine3.20 AS production

RUN apk --update add postgresql-client curl bash sudo

ARG NODE_ENV=prod

ENV NODE_ENV=${NODE_ENV}

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm install --production

COPY . .

COPY --from=local /usr/src/app/dist ./dist

RUN npm install -g pm2

CMD ["pm2-runtime", "start", "pm2.json", "--env", "prod"]