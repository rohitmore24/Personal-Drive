import { Client, TablesDB, Storage, Query, Permission, Role } from "node-appwrite";

export default async ({ req, res, error }) => {
  // Appwrite tells us who called the function
  const callerId = req.headers["x-appwrite-user-id"];
  if (!callerId) {
    return res.json({ ok: false, message: "Please sign in first." }, 401);
  }

  let body = {};
  try {
    body = JSON.parse(req.bodyText || "{}");
  } catch {
    return res.json({ ok: false, message: "Invalid request." }, 400);
  }

  const action = body.action; // 'share' or 'unshare'
  const rowId = body.rowId;
  const email = String(body.email || "")
    .trim()
    .toLowerCase();

  if (!["share", "unshare"].includes(action) || !rowId || !email) {
    return res.json({ ok: false, message: "Missing information." }, 400);
  }

  const client = new Client().setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT).setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID).setKey(req.headers["x-appwrite-key"]); // temporary key made for this run

  const tablesDB = new TablesDB(client);
  const storage = new Storage(client);

  const databaseId = process.env.DATABASE_ID;
  const usersTableId = process.env.USERS_TABLE_ID;
  const filesTableId = process.env.FILES_TABLE_ID;
  const bucketId = process.env.BUCKET_ID;

  try {
    // 1. only the owner may share
    const row = await tablesDB.getRow({ databaseId, tableId: filesTableId, rowId });
    if (row.accountId !== callerId) {
      return res.json({ ok: false, message: "Only the owner can share this file." }, 403);
    }

    // 2. find the other person by email
    const found = await tablesDB.listRows({
      databaseId,
      tableId: usersTableId,
      queries: [Query.equal("email", email), Query.limit(1)],
    });
    const target = found.rows[0];

    const sharedWith = row.sharedWith || [];
    let newShared = sharedWith;
    let changePermissions;

    if (action === "share") {
      if (!target) {
        return res.json({ ok: false, message: "No user found with that email." }, 404);
      }
      if (target.accountId === callerId) {
        return res.json({ ok: false, message: "You already own this file." }, 400);
      }
      if (sharedWith.includes(email)) {
        return res.json({ ok: false, message: "Already shared with this person." }, 400);
      }
      newShared = [...sharedWith, email];
      const readPermission = Permission.read(Role.user(target.accountId));
      changePermissions = (list) => [...new Set([...list, readPermission])];
    } else {
      newShared = sharedWith.filter((e) => e !== email);
      const readPermission = target ? Permission.read(Role.user(target.accountId)) : null;
      changePermissions = (list) => list.filter((p) => p !== readPermission);
    }

    // 3. update the file permissions and the row
    const file = await storage.getFile({ bucketId, fileId: row.bucketFileId });
    await storage.updateFile({
      bucketId,
      fileId: row.bucketFileId,
      permissions: changePermissions(file.$permissions),
    });
    await tablesDB.updateRow({
      databaseId,
      tableId: filesTableId,
      rowId,
      data: { sharedWith: newShared },
      permissions: changePermissions(row.$permissions),
    });

    return res.json({ ok: true, sharedWith: newShared });
  } catch (err) {
    error(err.message);
    return res.json({ ok: false, message: err.message }, 500);
  }
};
