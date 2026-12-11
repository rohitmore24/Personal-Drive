# Personal Drive

A Google Drive-style file storage web app built with **React**, **Vite**, **Tailwind CSS** and **Appwrite**. Users can sign up, upload files, organise them by type, preview, download, rename, delete and share files with other users by email.

> Live demo: _add your link here after deploying_

## Features

- **Authentication**: sign up, sign in and log out with email and password
- **File upload**: upload one or many files at once (up to 10 MB each)
- **Automatic categories**: files are sorted into Documents, Images, Media (video and audio) and Others
- **Image thumbnails**: small previews for images in the file list
- **Open and download**: private files are fetched securely with a short-lived token
- **Rename and delete**: owners can rename or delete their files
- **Sharing by email**: share a file with another user, see who has access and remove them again
- **Shared with me**: a page that lists files other people shared with you (read-only)
- **Search and sorting**: search by name, sort by date, name or size
- **Storage dashboard**: total space used, with a progress bar and a breakdown per file type
- **Responsive layout**: slide-in menu on phones and a fixed sidebar and header on larger screens

## Tech stack

| Part | Technology |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Icons | Lucide React |
| Backend | Appwrite (Auth, TablesDB, Storage, Functions) |

## How it works

1. **Login**: Appwrite Auth creates the account and session. A profile row is saved in the `users` table.
2. **Upload**: the file goes into an Appwrite Storage bucket, and its details (name, type, size, owner) go into the `files` table. Both get permissions so only the owner can read them.
3. **Listing**: the app queries the `files` table by owner and file type.
4. **Private files**: the app requests a short-lived token (JWT) and fetches the file with it, so open, download and thumbnails work without third-party cookies.
5. **Sharing**: browsers can't give another user access to a file, so an **Appwrite Function** (`share-file-function`) does it on the server. It checks that the caller owns the file, finds the other user by email and adds read permission to the file and its row.

## Project structure

```
├── share-file-function/     # Appwrite Function used for sharing
│   ├── index.js
│   └── package.json
├── src/
│   ├── components/          # AppLayout, FileRow, FileList, FileUploader, ShareDialog, ...
│   ├── hooks/               # useAuth, useFiles, useStorageUsage
│   ├── lib/                 # appwrite.js (setup), auth.js, files.js, utils.js
│   ├── pages/               # SignIn, SignUp, Dashboard, FilesPage
│   ├── App.jsx              # routes
│   └── main.jsx
├── vercel.json              # routing fix for hosting
└── package.json
```

## Run it locally

### 1. Clone and install

```bash
git clone https://github.com/rohitmore24/Personal-Drive.git
cd Personal-Drive
pnpm install
```

### 2. Set up Appwrite

Create a free project at [cloud.appwrite.io](https://cloud.appwrite.io), then:

1. **Add a Web platform** with the hostname `localhost`.
2. **Create a database** with two tables:

   **`users`**: `fullName` (varchar 255), `email` (varchar 255), `accountId` (varchar 255). Add a key index on `email`.

   **`files`**: `name` (varchar 255), `type` (varchar 50), `extension` (varchar 50), `size` (integer), `bucketFileId` (varchar 255), `accountId` (varchar 255), `sharedWith` (varchar 255, array). Add key indexes on `accountId` and `type`.

3. For both tables, set the permission **Create** for **Users** only, and turn on **Row security**.
4. **Create a storage bucket** with **Create** for **Users** and **File security** turned on.
5. **Deploy the share function**: create a Node.js function from the `share-file-function` folder. Give it the scopes `rows.read`, `rows.write`, `files.read` and `files.write`, let **Users** execute it, and add these environment variables: `DATABASE_ID`, `USERS_TABLE_ID`, `FILES_TABLE_ID`, `BUCKET_ID`.

### 3. Add your environment variables

Create a `.env.local` file in the project root:

```env
VITE_APPWRITE_ENDPOINT=https://YOUR_REGION.cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DATABASE_ID=your_database_id
VITE_APPWRITE_USERS_TABLE_ID=your_users_table_id
VITE_APPWRITE_FILES_TABLE_ID=your_files_table_id
VITE_APPWRITE_BUCKET_ID=your_bucket_id
VITE_APPWRITE_SHARE_FUNCTION_ID=your_function_id
```

### 4. Start the app

```bash
pnpm dev
```

Open `http://localhost:5173`.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm preview` | Preview the production build |

## Known limits

- Uploads are limited to 10 MB per file.
- Search and sorting work on the files already loaded in the browser (up to 100 per page).
- Shared files are read-only for the person they are shared with.
- The storage bar uses 2 GB as a display limit, not an enforced quota.

## Ideas for the future

- Folders and drag-and-drop uploads
- Public share links
- Server-side search for very large libraries
- Moving the first load to pagination

## Credits

Inspired by the [jsmastery-pro/storage-management](https://github.com/jsmastery-pro/storage-management) project (Next.js), rebuilt with React and Vite and extended with a different auth flow, token-based file access and a sharing function.
