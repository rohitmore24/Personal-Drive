import { Client, Account, TablesDB, Storage, Functions } from "appwrite";

export const appwriteConfig = {
  endpoint: import.meta.env.VITE_APPWRITE_ENDPOINT,
  projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID,
  databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID,
  usersTableId: import.meta.env.VITE_APPWRITE_USERS_TABLE_ID,
  filesTableId: import.meta.env.VITE_APPWRITE_FILES_TABLE_ID,
  bucketId: import.meta.env.VITE_APPWRITE_BUCKET_ID,
  shareFunctionId: import.meta.env.VITE_APPWRITE_SHARE_FUNCTION_ID,
};

const client = new Client().setEndpoint(appwriteConfig.endpoint).setProject(appwriteConfig.projectId);

export const account = new Account(client); // login, signup, sessions
export const tablesDB = new TablesDB(client); // database rows
export const storage = new Storage(client); // actual files
export const functions = new Functions(client) // runs our server function
