import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      faceIdEnabled?: boolean;
      faceVerified?: boolean;
      faceRegisteredAt?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    faceIdEnabled?: boolean;
    faceVerified?: boolean;
    faceRegisteredAt?: string | null;
    dbFetchAt?: number;
  }
}
