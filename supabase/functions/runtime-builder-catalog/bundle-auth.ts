export interface BundleUser {
  id: string;
  is_anonymous?: boolean;
}

export async function authenticateBundleCaller(
  req: Request,
  getUser: (token: string) => Promise<BundleUser | null>,
): Promise<BundleUser | null> {
  const token = /^Bearer\s+(\S+)$/i.exec(req.headers.get("Authorization") ?? "")?.[1];
  if (!token) return null;
  const user = await getUser(token);
  return user && !user.is_anonymous ? user : null;
}