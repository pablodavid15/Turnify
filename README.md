# Turnify

Turnify agora e o projeto principal do app de escala, com fluxo semelhante ao LouveApp:

- Login por usuario
- Cadastro de pessoas
- Uma pessoa com varias funcoes
- Escala criada por admin
- Uso em varios celulares

## Estrutura

- `backend/` - API Node.js + MongoDB para autenticacao e dados
- `frontend/app/` - App mobile React Native com Expo

## Rodar o backend

1. Entre em `backend/`
2. Instale dependencias com `npm install`
3. Copie `.env.example` para `.env` e ajuste se quiser
4. Rode `npm start`

Padrao de login admin:

- Email: `admin@turnify.local`
- Senha: `admin123`

## Rodar o app mobile

1. Entre em `frontend/app/`
2. Instale dependencias com `npm install`
3. Ajuste `expo.extra.apiBaseUrl` em `app.json` para o IP do backend
4. Rode `npm start`
5. Abra no Expo Go

## Atualizacao entre celulares

O app faz refresh automatico a cada 10 segundos para manter as escalas atualizadas em mais de um celular.