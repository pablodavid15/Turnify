# Turnify App (Frontend)

App mobile React Native com Expo para o sistema de escala do Turnify.

## Funcionalidades

- Login
- Cadastro de pessoas
- Cadastro de funcoes
- Vinculo de varias funcoes por pessoa
- Criacao e exclusao de escalas por admin
- Atualizacao automatica a cada 10 segundos

## Como rodar

1. Garanta que o backend em `../../backend` esteja rodando.
2. Instale dependencias:

```bash
npm install
```

4. Inicie:

```bash
npm start
```

5. Abra o app no Expo Go.

## Teste web (localhost)

Backend com nodemon:

```bash
cd ../../backend
npm install
npm run dev
```

Frontend web local:

```bash
npm run web:local
```

Se aparecer erro de `fetch failed` do Expo CLI:

```bash
npm run web:local:offline
```

Abra no navegador a URL que o Expo mostrar (normalmente `http://localhost:8081`).

## Login padrao

- Email: `admin@turnify.local`
- Senha: `admin123`