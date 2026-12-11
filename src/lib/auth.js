import { ID, Permission, Role } from "appwrite";
import { account, tablesDB, appwriteConfig } from "@/lib/appwrite";

export async function getCurrentUser() {
  try {
    return await account.get();
  } catch {
    return null; // nobody is logged in
  }
}

export async function signUp({ fullName, email, password }) {
  const accountId = ID.unique();

  // 1. create the account
  await account.create({
    userId: accountId,
    email,
    password,
    name: fullName,
  });

  // 2. log in (needed before we can write to the database)
  await account.createEmailPasswordSession({ email, password });

  // 3. save profile row, readable/editable only by this user
  await tablesDB.createRow({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.usersTableId,
    rowId: ID.unique(),
    data: { fullName, email, accountId },
    permissions: [Permission.read(Role.user(accountId)), Permission.update(Role.user(accountId)), Permission.delete(Role.user(accountId))],
  });
}

export async function signIn({ email, password }) {
  await account.createEmailPasswordSession({ email, password });
}

export async function signOut() {
  await account.deleteSession({ sessionId: "current" });
}
