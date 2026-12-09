# Minhas Listas

Aplicação web para organizar listas e tarefas, com autenticação de usuários e sincronização em tempo real. O projeto foi desenvolvido com React, Vite e Firebase, com uma interface responsiva para desktop e dispositivos móveis.

## Destaques técnicos

- Componentes React organizados por responsabilidade e estado gerenciado com Hooks.
- Operações CRUD e atualização em tempo real com listeners do Firestore.
- Autenticação integrada a regras de acesso por usuário.
- Configuração por variáveis de ambiente e build preparado para publicação na Vercel.

## Funcionalidades

- Cadastro, login e recuperação de senha por e-mail.
- Opções de autenticação com Google, GitHub e Microsoft, quando habilitadas no Firebase.
- Criação, renomeação, conclusão e exclusão de listas.
- Criação, edição, conclusão e exclusão de tarefas.
- Exportação de listas com o status das tarefas para compartilhar pelo WhatsApp.
- Atualização em tempo real com Cloud Firestore.
- Dados organizados por usuário autenticado.
- Opção para manter a sessão conectada.
- Interface adaptável a telas menores.

## Tecnologias

- React 18
- Vite
- Firebase Authentication
- Cloud Firestore
- CSS

## Executar localmente

Requer Node.js e npm. Na pasta do projeto, configure as variáveis do Firebase e inicie o servidor. Os comandos usam `npm.cmd` para evitar o bloqueio de scripts do PowerShell no Windows.

```powershell
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Abra no navegador o endereço informado pelo Vite, normalmente `http://localhost:5173`.

O arquivo `.env.example` mostra as variáveis necessárias. Se usar outro projeto Firebase, atualize os valores correspondentes no `.env`:

| Variável | Finalidade |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Identifica o app Web do Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Domínio do Firebase Authentication |
| `VITE_FIREBASE_PROJECT_ID` | Identificador do projeto |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Identificador do remetente |
| `VITE_FIREBASE_APP_ID` | Identificador do app Web |

Para gerar e conferir a versão de produção localmente:

```powershell
npm.cmd run build
npm.cmd run preview
```

## Configuração do Firebase

1. No [Firebase Console](https://console.firebase.google.com/), crie um projeto e registre um app Web. Use os valores desse app nas variáveis `VITE_FIREBASE_*`.
2. Em **Authentication**, habilite **E-mail/senha**. Habilite também Google, GitHub e/ou Microsoft se quiser oferecer esses métodos de login.
3. Crie o banco em **Cloud Firestore** e configure as regras para que cada usuário acesse somente seus próprios dados:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

4. Em **Authentication > Configurações > Domínios autorizados**, inclua `localhost` para desenvolvimento e o domínio publicado para produção.

Os dados são salvos por usuário nesta estrutura:

```text
users/{uid}
└── lists/{listId}
    └── tasks/{taskId}
```

## Publicar na Vercel

1. Envie o projeto para um repositório no GitHub e importe-o na [Vercel](https://vercel.com/new).
2. Em **Settings > Environment Variables**, cadastre as cinco variáveis `VITE_FIREBASE_*` usadas no ambiente local.
3. Faça um novo deploy e adicione o domínio da Vercel aos domínios autorizados do Firebase Authentication.

A Vercel detecta o Vite automaticamente; o comando de build é `npm run build` e a pasta de saída é `dist`.

## Segurança

O arquivo `.env` não deve ser enviado ao GitHub; ele já está excluído pelo `.gitignore`. A configuração do Firebase para aplicações Web é entregue ao navegador e não deve ser tratada como segredo. A proteção dos dados depende da autenticação e das regras do Cloud Firestore.

## Estrutura do projeto

| Arquivo | Responsabilidade |
| --- | --- |
| `App.jsx` | Gerencia o estado de autenticação e a tela exibida |
| `Auth.jsx` | Cadastro, login e recuperação de senha |
| `Tasks.jsx` | Gerenciamento de listas e tarefas |
| `firebase.js` | Inicialização do Firebase |
| `main.jsx` | Inicialização do React |
| `styles.css` | Estilos e layout responsivo |
