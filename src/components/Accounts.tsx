import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, Eye, EyeOff, LogOut, RefreshCw, UserPlus, Users, X } from 'lucide-react';
import { connections, type Authenticate, type Connections, type Credentials, type FriendAction } from '../engine/account';
import { FoxMark } from './Emblem';
import './Accounts.css';

function Modal({ title, close, children, locked }: {
  title: string; close: () => void; children: ReactNode; locked: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return createPortal(
    <dialog className="player-dialog" ref={ref} aria-labelledby="player-heading"
      onCancel={e => { e.preventDefault(); if (!locked) close(); }}>
      <div className="player-bar">
        <FoxMark />
        <h2 id="player-heading">{title}</h2>
        <button type="button" aria-label="Close" disabled={locked} onClick={close}><X size={22} /></button>
      </div>
      {children}
    </dialog>, document.body,
  );
}

export function AccountDialog({ username, signIn, signOut, close }: {
  username?: string | null; signIn: Authenticate; signOut?: () => Promise<void>; close: () => void;
}) {
  const [mode, setMode] = useState<Credentials['action']>('login');
  const [visible, reveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState('');
  const titles = { login: 'Sign in', register: 'Create account', upgrade: 'Upgrade profile' };
  const login = mode === 'login';
  function change(next: Credentials['action']) {
    setMode(next);
    fail('');
    reveal(false);
  }
  async function submit(form: HTMLFormElement) {
    const fields = new FormData(form);
    const password = String(fields.get('password'));
    if (!username && !login && password !== fields.get('confirm')) return fail('Passwords do not match.');
    setBusy(true);
    fail('');
    try {
      if (username) await signOut!();
      else await signIn({
        action: mode, username: String(fields.get('username')), password,
        code: mode === 'upgrade' ? String(fields.get('code')) : undefined,
      });
      close();
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal title={username ? '@' + username : titles[mode]} close={close} locked={busy}>
      <form onSubmit={e => { e.preventDefault(); void submit(e.currentTarget); }}>
        {username ? (
          <p>Your account saves your progress across devices. Signing out returns you to guest play.</p>
        ) : (
          <>
            <p>{mode === 'upgrade'
              ? 'For profiles created before passwords, ask the game administrator for a one-time code. Your scores and streak will carry over.'
              : login ? 'Sync your progress, add friends and play the official Daily Five.'
              : 'Your guest training history will carry over. Guest Daily Five attempts stay on this device.'}</p>
            <label>Username
              <input name="username" required autoComplete="username" autoCapitalize="none" spellCheck={false}
                minLength={2} maxLength={24} placeholder="Username" />
            </label>
            {mode === 'register' && <small>2–24 letters, numbers, underscores or hyphens.</small>}
            {mode === 'upgrade' && <label>Upgrade code
              <input name="code" required autoComplete="one-time-code" autoCapitalize="none" />
            </label>}
            <label htmlFor="account-password">{login ? 'Password' : 'New password'}</label>
              <div className="secret-field">
                <input key={mode} name="password" id="account-password" required type={visible ? 'text' : 'password'}
                  autoComplete={login ? 'current-password' : 'new-password'}
                  minLength={login ? 1 : 15} maxLength={256} />
                <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => reveal(!visible)}>
                  {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            {!login && <>
              <small>Use at least 15 characters. Spaces are welcome.</small>
              <label>Confirm password
                <input name="confirm" required type={visible ? 'text' : 'password'} autoComplete="new-password" maxLength={256} />
              </label>
            </>}
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="btn btn-primary">
          {busy ? 'Please wait…' : username ? <><LogOut size={16} /> Sign out</> : titles[mode]}
        </button>
      </form>
      {!username && <div className="account-links">
        <button disabled={busy} onClick={() => change(login ? 'register' : 'login')}>
          {login ? 'Create account' : 'Back to sign in'}
        </button>
        {mode !== 'upgrade' && <button disabled={busy} onClick={() => change('upgrade')}>Upgrade old profile</button>}
      </div>}
    </Modal>
  );
}

export function Friends({ username, onChange, compact = false }: {
  username: string; onChange?: () => void; compact?: boolean;
}) {
  const [open, show] = useState(false);
  const [list, setList] = useState<Connections>();
  const [target, edit] = useState('');
  const [error, fail] = useState('');
  const [busy, pending] = useState(false);
  const [confirm, remove] = useState('');
  const generation = useRef(0);

  async function sync(action?: FriendAction, name?: string) {
    const id = ++generation.current;
    pending(true);
    fail('');
    try {
      const result = await connections(username, action, name);
      if (generation.current !== id) return;
      setList(result);
      if (action === 'request') edit('');
      if (action === 'accept' || action === 'remove') onChange?.();
      remove('');
    } catch (e) {
      if (generation.current === id) fail(e instanceof Error ? e.message : 'Please try again.');
    } finally {
      if (generation.current === id) pending(false);
    }
  }
  useEffect(() => {
    void sync();
    return () => { generation.current++; };
  }, [username]);

  const count = list?.incoming.length ?? 0;
  return (
    <>
      <button type="button" className={compact ? 'friend-toggle mini' : 'friend-toggle btn btn-secondary btn-sm'}
        aria-label={count ? 'Friends, ' + count + ' pending' : 'Friends'} title="Friends"
        onClick={() => { show(true); void sync(); }}>
        <Users size={19} />{!compact && 'Friends'}{count > 0 && <b>{count}</b>}
      </button>
      {open && <Modal title="Friends" close={() => { show(false); remove(''); }} locked={busy}>
        <p>Share <strong>@{username}</strong> with friends. Accepted friends can see your FCR and completed Daily Five scores.</p>
        <form className="invite-form" onSubmit={e => { e.preventDefault(); void sync('request', target); }}>
          <input required aria-label="Friend’s username" placeholder="Friend’s username" maxLength={25}
            autoComplete="off" autoCapitalize="none" spellCheck={false} value={target} onChange={e => edit(e.target.value)} />
          <button className="btn btn-primary" disabled={busy || !target.trim()}><UserPlus size={17} /> Send request</button>
        </form>
        {error && <p role="alert">{error}</p>}
        <div className="friend-count">
          <span>{busy ? 'Syncing…' : count ? count + ' incoming' : 'No incoming requests'}</span>
          <button disabled={busy} onClick={() => sync()}><RefreshCw size={14} /> Refresh</button>
        </div>
        {list?.incoming.map(name => (
          <div className="friend-row" key={name}>
            <strong>@{name}</strong>
            <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => sync('accept', name)}><Check size={14} /> Accept</button>
            <button className="btn btn-secondary btn-sm" disabled={busy} onClick={() => sync('decline', name)}>Decline</button>
          </div>
        ))}
        {!!list?.outgoing.length && <h3>Sent requests</h3>}
        {list?.outgoing.map(name => (
          <div className="friend-row" key={name}>
            <strong>@{name}</strong>
            <button disabled={busy} onClick={() => sync('cancel', name)}>Cancel request</button>
          </div>
        ))}
        {list && <h3>Your friends · {list.friends.length}</h3>}
        {list?.friends.length === 0 && <p>Send a request to get your friends leaderboard started.</p>}
        {list?.friends.map(name => (
          <div className="friend-row" key={name}>
            <strong>@{name}</strong>
            {confirm === name ? <>
              <button className="btn btn-danger btn-sm" disabled={busy} onClick={() => sync('remove', name)}>Confirm removal</button>
              <button disabled={busy} onClick={() => remove('')}>Cancel</button>
            </> : <button disabled={busy} onClick={() => remove(name)}>Remove</button>}
          </div>
        ))}
      </Modal>}
    </>
  );
}
