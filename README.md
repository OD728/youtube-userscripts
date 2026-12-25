# YouTube Userscripts

**YouTube userscripts:** a collection of userscripts for YouTube. Works with [Tampermonkey](https://www.tampermonkey.net/), Violentmonkey, or any userscript manager.

## Scripts

| Script | Description |
| --- | --- |
| [Default Speed](scripts/youtube-default-speed.user.js) | Starts every video at 1.30x. You can still change the speed by hand. Skips YouTube Music and live streams. |
| [Simple Auto-Pause](scripts/youtube-auto-pause.user.js) | Stops videos from autoplaying when opened. Once you click or press a key, it stops interfering. |
| [Default 1440p](scripts/youtube-default-1440p.user.js) | Picks 1440p quality, or the closest available resolution. Waits for ads to finish first. |
| [5 Row](scripts/youtube-5-row.user.js) | Shows 5 videos per row on the home and subscriptions grids. CSS only. |
| [Hide Members Only](scripts/youtube-hide-members-only.user.js) | Hides "Members only" and "Members first" videos from grids and lists. Based on a script by Superflyin. |
| [Hide Shorts & Playables](scripts/youtube-hide-shorts-playables.user.js) | Hides Shorts (shelves, results, menu entry, channel tab), the YouTube Playables games shelf, and YouTube promos and ads: "YouTube featured" shelves, Premium banners and pop-ups, sponsored items, ad panels, merch and ticket shelves. Shorts links open as normal videos. |
| [Clean Interface](scripts/youtube-clean-sidebar.user.js) | Hides clutter: sidebar extras (Explore, More from YouTube, Report history, footer), header buttons (voice search, Create, Notifications), video action buttons (Join, Share, Save, Download…), AI/transcript extras, and Mix playlists, music videos and YouTube movies (including paid-channel ones like Paramount+) (including paid-channel ones like Paramount+) in the home feed, channel pages and watch-page sidebar (search results still show them), and the "Most relevant" shelf on the Subscriptions page. Works with YouTube in English and German. |
| [Country Flag](scripts/youtube-country-flag.user.js) | Shows the creator's country flag next to video titles, or 🌐 if the creator hasn't set a country. |

## Style

| Style | Description |
| --- | --- |
| [Clean Interface (CSS)](styles/youtube-clean-interface.user.css) | The Clean Interface script as a userstyle: same hiding, no userscript manager needed. Use one or the other. |
| [Square & Flat](styles/youtube.user.css) | Squares thumbnails and duration badges, removes the grey pill and hover background from buttons, hides the search, voice search, Create and Notifications buttons, and cuts transparency and blur. CSS for [Stylus](https://github.com/openstyles/stylus): open the file, click **Raw**, and Stylus offers to install it. |

## Install

1. Install a userscript manager extension (e.g. Tampermonkey).
2. Open a script file above, click **Raw**, and your manager will offer to install it.
   Or create a new script in the manager and paste the contents in.

Every script updates itself from this repository when a new version is published here.

## License

MIT, except **5 Row** (based on work by Dean) and **Hide Members Only** (based on work by Superflyin), which follow their original authors' terms.

## Notes

- **Country Flag privacy:** this script sends the ID of each video you open to a third-party service (`channel-info.pages.dev`) to look up the country. Results are cached for 7 days.
- New versions are prepared on the `improvements` branch and only moved here after they have been tested.
- These scripts rely on YouTube's page structure, which changes often. If one stops working, the selectors probably need updating.
