# X/Twitter - Hide Quoted Posts in Notifications

A Tampermonkey userscript that hides quoted-post notifications from `https://x.com/notifications`.

## What it does

Quoted-post notifications (where someone quotes a tweet) are hidden from the notifications timeline.  
Like, repost, follow, reply, and mention notifications are unaffected.

By default, **only notifications where your own post was quoted** are hidden.  
If no account handle is configured, all quoted-post notifications are hidden instead.

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) for your browser
2. Open `x-twitter-hide-quited-posts-in-notifications.js` and copy its contents, or drag the file into the Tampermonkey dashboard
3. On first visit to `https://x.com/notifications`, a dialog will appear asking for your X account handle (the part after `@`)

## Settings

To change your account handle after the initial setup:

1. Click the Tampermonkey extension icon in your browser toolbar
2. Click **「アカウントハンドルを設定」**
3. Enter your handle in the prompt and confirm

Leaving the handle empty hides all quoted-post notifications regardless of whose post was quoted.

## How it works

Quoted-post articles in the notifications feed are identified by the presence of a `div[role="link"]` element (the quoted-tweet card). Regular tweet articles such as replies and mentions only contain `<a role="link">` anchor elements.

When a handle is configured, the script additionally checks whether the quoted-tweet card contains the avatar of that user (`data-testid="UserAvatar-Container-{handle}"`), and hides the notification only if it matches.

New notifications are processed immediately as they enter the DOM via `MutationObserver`, so quoted posts are hidden before they appear on screen.

## License

MIT
