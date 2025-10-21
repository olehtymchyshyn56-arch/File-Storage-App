# File Storage Frontend

React + TypeScript + Vite + Tailwind CSS

## Структура проекту

```
frontend/
├── 📦 package.json
├── 📄 tsconfig.json
├── 📄 vite.config.ts
├── 📄 tailwind.config.js
├── 📄 env.example
│
├── 📁 public/
│   ├── index.html
│   ├── favicon.ico
│   └── logo.svg
│
├── 📁 src/
│   ├── main.tsx                     # Точка входу
│   ├── App.tsx                      # Головний компонент (layout + routes)
│   │
│   ├── 📁 api/                      # Усі запити до бекенду (Axios)
│   │   ├── axios.ts                 # Налаштування Axios + інтерцептори
│   │   ├── auth.api.ts              # Google login, logout, me
│   │   ├── users.api.ts             # /users/me, update
│   │   ├── files.api.ts             # upload, get, delete
│   │   ├── folders.api.ts          # create, rename, delete, list
│   │   ├── permissions.api.ts       # share, list
│   │   └── search.api.ts            # пошук
│   │
│   ├── 📁 auth/                     # Авторизація
│   │   ├── GoogleLoginButton.tsx
│   │   ├── CallbackHandler.tsx      # /auth/callback — приймає JWT із бекенду
│   │   ├── AuthContext.tsx          # Контекст користувача
│   │   └── ProtectedRoute.tsx       # Guard для приватних сторінок
│   │
│   ├── 📁 components/               # Універсальні компоненти
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx
│   │   ├── FolderCard.tsx
│   │   ├── FileCard.tsx
│   │   ├── UploadModal.tsx
│   │   ├── ShareModal.tsx
│   │   ├── Loader.tsx
│   │   └── EmptyState.tsx
│   │
│   ├── 📁 hooks/                    # Кастомні хуки
│   │   ├── useAuth.ts               # Поточний користувач
│   │   ├── useFiles.ts              # Отримання/оновлення файлів
│   │   ├── useFolders.ts            # Папки
│   │   ├── useSearch.ts             # Пошук
│   │   └── useUpload.ts             # Завантаження файлів
│   │
│   ├── 📁 pages/                    # Сторінки застосунку
│   │   ├── Auth/
│   │   │   ├── LoginPage.tsx        # Кнопка "Увійти через Google"
│   │   │   └── CallbackPage.tsx     # Обробляє JWT після авторизації
│   │   │
│   │   ├── Dashboard/
│   │   │   ├── DashboardPage.tsx    # Головна сторінка користувача
│   │   │   ├── FileList.tsx         # Відображення файлів у вибраній папці
│   │   │   ├── FolderTree.tsx       # Панель із вкладеними папками
│   │   │   └── SearchBar.tsx
│   │   │
│   │   ├── FileView/
│   │   │   └── FileViewPage.tsx     # Перегляд / завантаження конкретного файлу
│   │   │
│   │   ├── Shared/
│   │   │   └── SharedPage.tsx       # Перегляд спільних з користувачем файлів
│   │   │
│   │   ├── Profile/
│   │   │   └── ProfilePage.tsx      # /me — оновлення профілю
│   │   │
│   │   └── NotFound.tsx
│   │
│   ├── 📁 providers/
│   │   ├── QueryClientProvider.tsx  # React Query
│   │   └── ThemeProvider.tsx
│   │
│   ├── 📁 styles/
│   │   ├── globals.css
│   │   └── tailwind.css
│   │
│   ├── 📁 types/
│   │   ├── file.ts
│   │   ├── folder.ts
│   │   ├── user.ts
│   │   └── permission.ts
│   │
│   └── 📁 utils/
│       ├── formatDate.ts
│       ├── bytesToSize.ts
│       ├── getFileIcon.ts
│       └── constants.ts
│
└── 📄 README.md
```

## Технології

- **React 18** - UI бібліотека
- **TypeScript** - типізація
- **Vite** - збірщик
- **Tailwind CSS** - стилізація
- **React Router** - маршрутизація
- **React Query** - кешування даних
- **Axios** - HTTP клієнт
- **Lucide React** - іконки

## Встановлення

```bash
npm install
```

## Запуск

```bash
npm run dev
```

## Збірка

```bash
npm run build
```
