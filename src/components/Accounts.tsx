import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Check, Eye, EyeOff, LogIn, LogOut, Pencil, RefreshCw, UserPlus, Users, X } from 'lucide-react';
import { connections, type Authenticate, type Connections, type Credentials, type FriendAction } from '../engine/account';
import { avatars, type AvatarId } from '../engine/avatars';
import { CATEGORIES } from '../engine/categories';
import type { CognitiveCategory } from '../types/game';
import { Avatar, Emblem } from './Emblem';
import './Accounts.css';

function Modal({ title, close, children, locked, avatar, editIcon }: {
  title: string; close: () => void; children: ReactNode; locked: boolean;
  avatar?: AvatarId; editIcon?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return createPortal(
    <dialog className="player-dialog" ref={ref} aria-labelledby={heading}
      onCancel={e => {
        // A nested icon picker should only dismiss itself on Escape.
        e.stopPropagation();
        e.preventDefault();
        if (!locked) close();
      }}>
      <div className="player-bar">
        {avatar && !editIcon && <Avatar id={avatar} />}
        <div>
          <h2 id={heading}>{title}</h2>
          {editIcon && <button type="button" className="edit-icon" disabled={locked} onClick={editIcon}>
            {avatar && <Avatar id={avatar} />}
            <Pencil size={13} /> Change icon
          </button>}
        </div>
        <button type="button" aria-label="Close" disabled={locked} onClick={close}><X size={22} /></button>
      </div>
      {children}
    </dialog>, document.body,
  );
}

type IconSettings = { avatar: AvatarId; saveAvatar: (id: AvatarId) => Promise<void> };

function IconPicker({ avatar, saveAvatar, close }: IconSettings & { close: () => void }) {
  const [choice, select] = useState(avatar);
  const [busy, setBusy] = useState(false);
  const [error, fail] = useState(false);
  async function save() {
    setBusy(true);
    fail(false);
    try {
      await saveAvatar(choice);
      close();
    } catch {
      fail(true);
      setBusy(false);
    }
  }
  return (
    <Modal title="Choose your icon" close={close} locked={busy}>
      <div className="avatar-grid" role="radiogroup" aria-label="Profile icon">
        {(Object.keys(avatars) as AvatarId[]).map(id => (
          <label key={id} title={avatars[id]}>
            <input type="radio" name="avatar" value={id} aria-label={avatars[id]}
              checked={choice === id} disabled={busy} onChange={() => select(id)} />
            <Avatar id={id} />
            {choice === id && <Check size={14} strokeWidth={3} />}
          </label>
        ))}
      </div>
      {error && <p role="alert">Couldn’t save your icon. Check your connection and try again.</p>}
      <div className="avatar-footer">
        <Avatar id={choice} />
        <strong>{avatars[choice]}</strong>
        <button className="btn btn-primary" disabled={busy || choice === avatar} onClick={save}>
          {busy ? 'Saving…' : 'Save icon'}
        </button>
      </div>
    </Modal>
  );
}

export function ProfileDialog({
  username, avatar, saveAvatar, preferences, untimed, savePreferences, openLogin, signOut, close,
}: IconSettings & {
  username: string | null;
  preferences: CognitiveCategory[];
  untimed: boolean;
  savePreferences: (ids: CognitiveCategory[], untimed: boolean) => Promise<void>;
  openLogin: () => void;
  signOut: () => Promise<void>;
  close: () => void;
}) {
  const [choosingIcon, chooseIcon] = useState(false);
  // A profile can finish syncing while the dialog is open. Only override fields the player edits.
  const [focus, setFocus] = useState<CognitiveCategory[]>();
  const [pace, setPace] = useState<boolean>();
  const chosen = focus ?? preferences;
  const [pending, setPending] = useState<'save' | 'logout'>();
  const [error, fail] = useState('');
  const busy = !!pending;
  async function finish(action: 'save' | 'logout') {
    setPending(action);
    fail('');
    try {
      if (action === 'logout') await signOut();
      else await savePreferences(chosen, pace ?? untimed);
      close();
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Please try again.');
      setPending(undefined);
    }
  }

  return (
    <Modal title={username ? '@' + username : 'Guest profile'} avatar={avatar}
      editIcon={() => chooseIcon(true)} close={close} locked={busy}>
      {choosingIcon && <IconPicker avatar={avatar} saveAvatar={saveAvatar} close={() => chooseIcon(false)} />}
      <section className="profile-preferences" aria-labelledby="training-title">
        <h3 id="training-title">Training preferences</h3>
        <label className="training-pace">
          Play without timers
          <input type="checkbox" checked={pace ?? untimed} disabled={busy}
            aria-describedby="pace-note" onChange={e => setPace(e.target.checked)} />
        </label>
        <p id="pace-note">In round-based games, stay within the mistake limit to advance. Daily Five,
          Equilibrium, Power Grid and brief memory displays keep their timing. Adjusted pacing uses personal tiers only.</p>
        <h4>Curated Training</h4>
        <p>Choose one or more focus areas for your next five games. Your set refreshes at midnight UTC.</p>
        <div className="focus-options" role="group" aria-label="Training focus">
          <button disabled={busy} aria-pressed={!chosen.length} onClick={() => setFocus([])}>
            <Emblem name="all" /> Balanced training {!chosen.length && <Check size={17} />}
          </button>
          {CATEGORIES.map(({ id, name, color }) => {
            const selected = chosen.includes(id);
            return (
              <button key={id} disabled={busy} aria-pressed={selected}
                onClick={() => setFocus(selected ? chosen.filter(item => item !== id) : [...chosen, id])}>
                <Emblem name={id} color={color} /> {name} {selected && <Check size={17} />}
              </button>
            );
          })}
        </div>
        {error && <p role="alert">{error}</p>}
      </section>
      <div className="profile-actions">
        {username ? (
          <button className="sign-out" disabled={busy} onClick={() => finish('logout')}>
            <LogOut size={16} /> {pending === 'logout' ? 'Signing out…' : 'Sign out'}
          </button>
        ) : (
          <button className="sign-in" disabled={busy} onClick={openLogin}><LogIn size={16} /> Sign in</button>
        )}
        <button className="btn btn-primary" disabled={busy} onClick={() => finish('save')}>
          {pending === 'save' ? 'Saving…' : 'Save preferences'}
        </button>
      </div>
    </Modal>
  );
}

export function AccountDialog({ signIn, close, avatar, saveAvatar }: IconSettings & {
  signIn: Authenticate; close: () => void;
}) {
  const [mode, setMode] = useState<Credentials['action']>('login');
  const [choosingIcon, chooseIcon] = useState(false);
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
    if (!login && password !== fields.get('confirm')) return fail('Passwords do not match.');
    setBusy(true);
    fail('');
    try {
      await signIn({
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
    <Modal title={titles[mode]} close={close} locked={busy}
      avatar={avatar} editIcon={() => chooseIcon(true)}>
      {choosingIcon && <IconPicker avatar={avatar} saveAvatar={saveAvatar} close={() => chooseIcon(false)} />}
      <form onSubmit={e => { e.preventDefault(); void submit(e.currentTarget); }}>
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
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="btn btn-primary">
          {busy ? 'Please wait…' : titles[mode]}
        </button>
      </form>
      <div className="account-links">
        <button disabled={busy} onClick={() => change(login ? 'register' : 'login')}>
          {login ? 'Create account' : 'Back to sign in'}
        </button>
        {mode !== 'upgrade' && <button disabled={busy} onClick={() => change('upgrade')}>Upgrade old profile</button>}
      </div>
    </Modal>
  );
}

export function Friends({ username, avatar, onChange, compact = false }: {
  username: string; avatar: AvatarId; onChange?: () => void; compact?: boolean;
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
      {open && <Modal title="Friends" avatar={avatar} close={() => { show(false); remove(''); }} locked={busy}>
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
            <strong><Avatar id={list.avatars[name]} />@{name}</strong>
            <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => sync('accept', name)}><Check size={14} /> Accept</button>
            <button className="btn btn-secondary btn-sm" disabled={busy} onClick={() => sync('decline', name)}>Decline</button>
          </div>
        ))}
        {!!list?.outgoing.length && <h3>Sent requests</h3>}
        {list?.outgoing.map(name => (
          <div className="friend-row" key={name}>
            <strong><Avatar id={list.avatars[name]} />@{name}</strong>
            <button disabled={busy} onClick={() => sync('cancel', name)}>Cancel request</button>
          </div>
        ))}
        {list && <h3>Your friends · {list.friends.length}</h3>}
        {list?.friends.length === 0 && <p>Send a request to get your friends leaderboard started.</p>}
        {list?.friends.map(name => (
          <div className="friend-row" key={name}>
            <strong><Avatar id={list.avatars[name]} />@{name}</strong>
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
