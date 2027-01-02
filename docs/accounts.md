# Forethought accounts

Open **Profile** on the dashboard or go to Daily Five. Choose **Sign in** and then **Create account**. Choose a username and a password of 15–256 characters. Usernames are case insensitive and spaces become underscores. Save your password. This version has no email collection or self-service password reset.

New accounts import the current device’s guest training history for personal progress. Existing accounts load their own progress. Guest Daily Five attempts stay separate. To sign out, open your profile in the dashboard and choose **Sign out**. Training history and unfinished attempts may remain cached in browser storage on that device.

## Profile and training preferences

Select your picture or name in the dashboard header. The **Preferences** shortcut in Curated Training opens the same profile. Turn **Play without timers** on or off and choose your focus areas, then select **Save preferences**. Choose **Balanced training** to clear category selections. The next set of five games refreshes at midnight UTC.

Choose **Change icon**, select a picture and choose **Save icon**. The red fox is the default. Guests keep their choice on this device, and creating a new account carries it over. Signed-in players keep the same icon across devices. It appears beside their username in friend requests, the friends list and both friends leaderboards.

[Preview all 40 profile icons](profile-icons.png)

## Friends

Open **Friends** in the dashboard, FCR leaderboard or Daily Five. Enter a username with or without @ and choose **Send request**. The recipient can accept or decline. The sender can cancel a pending request. Either player can remove a friendship.

The FCR leaderboard counts standard training runs verified by the server and completed Expeditions verified from a signed-in journal. Your personal history also includes imports, offline play and adjusted timing. The Daily Five board uses today's completed sets. Both boards show you and your accepted friends. The [global comparison](daily-five.md#friends-and-global-placement) uses a rounded daily snapshot.

Ranked tiers start at Tier 1 with this update. Earlier training records lack the timing and tier history required for verification. They remain in your personal history. Adjusted timing uses a separate tier for each game. Changing your preferences takes effect the next time you start a game. Expedition progression still comes from your journal.

Guest Expeditions save in this browser. Open an existing guest journal on its original device within 30 days of the database update to copy it to browser storage. Signed-in journals still sync across devices.

## Upgrading old profiles

The old app never verified who owned a username. Existing names are reserved and retain their scores. A player needs a one-time code to set the first password. The game administrator should independently verify the owner before issuing a code.

The API adds the tables and columns through `ensureSchema` on first database use. After the update, open Daily Five once to initialize the schema. From the project root, with `DATABASE_URL` or `POSTGRES_URL` for the intended database in `.env.local`, run the following command, replacing `player_name` with the player’s username.

```sh
node --env-file=.env.local tools/upgrade-profile.mjs player_name
```

Give the code privately to that player. They choose **Sign in → Upgrade old profile** and enter their username, code and a new password. The code expires in 24 hours. Issuing a new one invalidates the previous code. This tool only works for passwordless profiles.

## Implementation and local testing

- The server uses Node’s scrypt with a random salt for each password. Only the derived value and salt are stored. A successful login issues a random 30-day HttpOnly session cookie. The database stores a digest of the token. Signing out revokes the current session.
- Production uses HTTPS, a host-only Secure cookie, same-origin checks for browser writes and database-backed attempt limits. The local HTTP exception is restricted to loopback development.
- On Vercel, the server uses the platform's [forwarded address](https://vercel.com/docs/headers/request-headers) for admission. Other environments share one fallback bucket until a trusted source is configured. The source budget is 60 attempts including up to 24 registrations per 10 minutes. Wrong credentials add a delay specific to the source and username.
- Each account can have 32 open games and 2,000 imports. The database allows 50,000 open games, 100,000 imports and 50,000 accounts. Review these limits in `api/_db.ts` as usage grows. Existing personal history is retained.
- Set [`CRON_SECRET`](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs) on Vercel for the daily maintenance job. The job rejects unauthenticated requests. During normal traffic a cleanup check also runs at most hourly. Cleanup removes expired throttles and login sessions, training sessions older than seven days and legacy guest journals older than 30 days.
- `npm run dev` uses an isolated in-memory PostgreSQL database. Restarting Vite clears test accounts. The upgrade command connects to the configured external database and does not target this local database.
- `npm test` runs integration tests in a fresh local database. `npm run check` covers client and API types.
