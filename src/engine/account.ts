import type { AvatarId } from './avatars';

export type Credentials = {
  action: 'login' | 'register' | 'upgrade';
  username: string;
  password: string;
  code?: string;
  avatar?: AvatarId;
};
export type Authenticate = (credentials: Credentials) => Promise<void>;
export type Connections = {
  friends: string[];
  incoming: string[];
  outgoing: string[];
  avatars: Record<string, AvatarId>;
};
export type FriendAction = 'request' | 'accept' | 'decline' | 'cancel' | 'remove';

export async function sessionFetch(url: string, options?: RequestInit) {
  const response = await fetch(url, options);
  if (response.status === 401) window.dispatchEvent(new Event('forethought:session-expired'));
  return response;
}

const jsonPost = (body: object): RequestInit => ({
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

export async function accountRequest(data?: Credentials | { action: 'logout' }): Promise<string | null> {
  const res = await fetch('/api/auth', {
    ...(data ? jsonPost(data) : {}), cache: 'no-store', signal: AbortSignal.timeout(12000),
  });
  const result = await res.json().catch(() => null);
  if (!res.ok || !result) throw Error(result?.error ?? 'Reconnect to access your account.');
  return result.username ?? null;
}

export async function connections(username: string, action?: FriendAction, target?: string): Promise<Connections> {
  const res = await sessionFetch('/api/friends' + (action ? '' : '?username=' + encodeURIComponent(username)), {
    ...(action ? jsonPost({ username, action, target }) : {}),
    cache: 'no-store', signal: AbortSignal.timeout(12000),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error ?? 'Could not load your friends.');
  return data;
}
