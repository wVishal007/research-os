import { getCollection } from "./db/mongodb";

export interface Notification {
  _id?: any;
  id: string;
  userId: string;
  actorId: string;
  actorName: string;
  actorImage?: string;
  type: "follow" | "like" | "comment" | "publish" | "mention";
  message: string;
  link?: string;
  read: boolean;
  createdAt: Date;
}

export async function createNotification(data: {
  userId: string;
  actorId: string;
  actorName: string;
  actorImage?: string;
  type: Notification["type"];
  message: string;
  link?: string;
}): Promise<void> {
  if (data.userId === data.actorId) return; // Don't notify self

  const collection = await getCollection("notifications");
  await collection.insertOne({
    id: crypto.randomUUID(),
    userId: data.userId,
    actorId: data.actorId,
    actorName: data.actorName,
    actorImage: data.actorImage || null,
    type: data.type,
    message: data.message,
    link: data.link || null,
    read: false,
    createdAt: new Date(),
  });
}

export async function getNotifications(
  userId: string,
  limit = 20,
  skip = 0
): Promise<Notification[]> {
  const collection = await getCollection("notifications");
  const docs = await collection
    .find({ userId })
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();
  return docs.map((d: any) => ({
    ...d,
    id: d.id || d._id.toString(),
  }));
}

export async function getUnreadCount(userId: string): Promise<number> {
  const collection = await getCollection("notifications");
  return collection.countDocuments({ userId, read: false });
}

export async function markAsRead(
  notificationId: string,
  userId: string
): Promise<boolean> {
  const collection = await getCollection("notifications");
  const result = await collection.updateOne(
    { id: notificationId, userId },
    { $set: { read: true } }
  );
  return result.modifiedCount > 0;
}

export async function markAllAsRead(userId: string): Promise<void> {
  const collection = await getCollection("notifications");
  await collection.updateMany({ userId, read: false }, { $set: { read: true } });
}
