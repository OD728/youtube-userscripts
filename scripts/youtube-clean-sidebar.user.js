// ==UserScript==
// @name         YouTube Clean Interface
// @namespace    https://github.com/OD728
// @version      1.5.0
// @description  Square thumbnails, flat buttons and search box, and hides clutter: sidebar extras (Explore, More from YouTube, Report history, footer), header buttons, video action buttons, AI/transcript extras, Mixes, music videos and movies in feeds and recommendations, and the "Most relevant" shelf on Subscriptions.
// @author       OD728
// @license      MIT
// @icon         https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// @match        https://www.youtube.com/*
// @grant        none
// @run-at       document-start
// @homepageURL  https://github.com/OD728/youtube-userscripts
// @supportURL   https://github.com/OD728/youtube-userscripts/issues
// @downloadURL  https://raw.githubusercontent.com/OD728/youtube-userscripts/main/scripts/youtube-clean-sidebar.user.js
// @updateURL    https://raw.githubusercontent.com/OD728/youtube-userscripts/main/scripts/youtube-clean-sidebar.user.js
// ==/UserScript==

(function () {
    'use strict';

    // Each section is its own rule: if YouTube changes something and one
    // selector becomes invalid, only that section stops working.
    const css = `
        /* ---------- Left sidebar ----------
           Sections are recognized by the links inside them, not by their
           titles, so this works in any language. */

        /* A section is only hidden as a whole if it doesn't also hold Home
           or Subscriptions: YouTube's newer sidebar can put everything into
           one section. */

        /* "Explore": Music, Movies & TV, Live, Gaming, Podcasts, Memberships
           "More from YouTube": Premium, Music, Kids, Labs */
        ytd-guide-section-renderer:has(a[href^="/feed/storefront"], a[href^="/gaming"],
            a[href^="/podcasts"], a[href*="youtubekids.com"], a[href="/premium"]):not(:has(a[href="/"], a[href^="/feed/subscriptions"])),

        /* The same links as single entries, for when they share a section */
        ytd-guide-entry-renderer:has(a[href^="/feed/storefront"]),
        ytd-guide-entry-renderer:has(a[href^="/gaming"]),
        ytd-guide-entry-renderer:has(a[href^="/podcasts"]),
        ytd-guide-entry-renderer:has(a[href*="youtubekids.com"]),
        ytd-guide-entry-renderer:has(a[href="/premium"]),

        /* "Report history" entry, plus its section unless Settings is in it too.
           (CSS doesn't allow :has() inside :has().) */
        ytd-guide-entry-renderer:has(a[href^="/reporthistory"]),
        ytd-guide-entry-renderer:has(a[title="Report history"]),
        ytd-guide-entry-renderer:has(a[title="Meldeverlauf"]),
        ytd-guide-section-renderer:has(a[href^="/reporthistory"]):not(:has(a[href="/"], a[href^="/feed/subscriptions"], a[href^="/account"])),

        /* Footer: About, Press, Copyright ... Terms, Privacy ... (c) Google LLC */
        ytd-guide-renderer #footer {
            display: none !important;
        }

        /* ---------- Header ----------
           Voice search, Create, Notifications, country code, search button.
           Element names and ids work in any language; the aria-labels are
           listed in English and German. */
        #voice-search-button.ytd-masthead,
        ytd-masthead ytd-notification-topbar-button-renderer,
        button[aria-label="Search with your voice"],
        button[aria-label="Sprachsuche"],
        button[aria-label="Create"],
        button[aria-label="Erstellen"],
        button[aria-label="Notifications"],
        button[aria-label="Benachrichtigungen"],
        #country-code,
        .ytSearchboxComponentSearchButton,
        .ytSearchboxComponentSearchButtonDark {
            display: none !important;
        }

        /* ---------- Buttons under the video ----------
           Join, Share, Thanks, Clip, Download, Save, and the extra button row.
           Join and Download by element/id (any language), the rest by
           aria-label in English and German. */
        ytd-watch-flexy #sponsor-button,
        ytd-watch-flexy ytd-download-button-renderer,
        button[aria-label="Join this channel"],
        button[aria-label="Kanalmitglied werden"],
        button[aria-label="Mitglied werden"],
        ytd-watch-flexy ytd-menu-renderer button[aria-label="Share"],
        ytd-watch-flexy ytd-menu-renderer button[aria-label="Teilen"],
        ytd-watch-flexy ytd-menu-renderer button[aria-label="Thanks"],
        ytd-watch-flexy ytd-menu-renderer button[aria-label="Danke"],
        ytd-watch-flexy ytd-menu-renderer button[aria-label="Clip"],
        ytd-watch-flexy ytd-menu-renderer button[aria-label="Download"],
        ytd-watch-flexy ytd-menu-renderer button[aria-label="Herunterladen"],
        ytd-watch-flexy ytd-menu-renderer button[aria-label="Save"],
        ytd-watch-flexy ytd-menu-renderer button[aria-label="Speichern"],
        ytd-watch-flexy #flexible-item-buttons {
            display: none !important;
        }

        /* ---------- Extras on the watch page ----------
           AI video summary, "Ask" (AI chat) section, transcript section,
           reply-thread lines in comments, stacked-playlist decoration */
        #video-summary,
        .ytVideoDescriptionYouchatSectionViewModelHost,
        .ytd-video-description-transcript-section-renderer,
        .ytSubThreadConnection,
        .ytCollectionsStackCollectionStack2,
        .ytCollectionsStackCollectionStack1 {
            display: none !important;
        }
    `;

    // Mixes, music videos and YouTube movies in the home feed, channel
    // pages and the watch-page sidebar. Search results are left alone, so
    // something you search for on purpose still shows up.
    // YouTube links both "Mix - ..." playlists and music videos (the ones
    // with the music-note duration badge) as a radio:
    // /watch?v=ID&list=RD...&start_radio=1. That works in every language.
    const feedCss = `
        /* Mix playlists, older layout */
        ytd-browse ytd-radio-renderer,
        ytd-browse ytd-grid-radio-renderer,
        ytd-watch-flexy ytd-compact-radio-renderer,

        /* Mixes and music videos, by their radio link */
        ytd-rich-item-renderer:has(a[href*="start_radio=1"]),
        ytd-rich-item-renderer:has(a[href*="list=RD"]),
        ytd-browse ytd-grid-video-renderer:has(a[href*="start_radio=1"]),
        ytd-watch-flexy ytd-compact-video-renderer:has(a[href*="start_radio=1"]),
        ytd-browse yt-lockup-view-model:has(a[href*="start_radio=1"]),
        ytd-browse yt-lockup-view-model:has(a[href*="list=RD"]),
        ytd-watch-flexy #secondary yt-lockup-view-model:has(a[href*="start_radio=1"]),
        ytd-watch-flexy #secondary yt-lockup-view-model:has(a[href*="list=RD"]) {
            display: none !important;
        }

        /* Backup: the music-note icon in the duration badge. Its own rule,
           so a change here can't break the rules above. */
        ytd-rich-item-renderer:has(badge-shape path[d^="M5.5 1.383V6.88"]),
        ytd-browse yt-lockup-view-model:has(badge-shape path[d^="M5.5 1.383V6.88"]),
        ytd-watch-flexy #secondary yt-lockup-view-model:has(badge-shape path[d^="M5.5 1.383V6.88"]) {
            display: none !important;
        }

        /* YouTube movies ("Free of charge" / price badge, age rating like
           FSK 12). Their own element, the "Commerce" badge style, or a link
           to the official "YouTube Movies & TV" channel. */
        ytd-browse ytd-movie-renderer,
        ytd-browse ytd-grid-movie-renderer,
        ytd-watch-flexy ytd-compact-movie-renderer,
        ytd-rich-item-renderer:has(ytd-movie-renderer),
        ytd-rich-item-renderer:has(badge-shape.ytBadgeShapeCommerce),
        ytd-rich-item-renderer:has(a[href="/channel/UCuVPpxrm2VAgpH3Ktln4HXg"]),
        ytd-browse yt-lockup-view-model:has(badge-shape.ytBadgeShapeCommerce),
        ytd-watch-flexy #secondary yt-lockup-view-model:has(badge-shape.ytBadgeShapeCommerce),
        ytd-watch-flexy #secondary yt-lockup-view-model:has(a[href="/channel/UCuVPpxrm2VAgpH3Ktln4HXg"]) {
            display: none !important;
        }

        /* Paid channel movies and shows (e.g. Paramount+): a lock badge with
           the channel name and a "YouTube featured" label, often with no
           price badge. Matched by the badge styles and the lock icon. */
        ytd-rich-item-renderer:has(badge-shape.ytBadgeShapePromoted),
        ytd-rich-item-renderer:has(badge-shape.ytBadgeShapeSimpleBlueIcon path[d^="M6 .5A2.5"]),
        ytd-browse yt-lockup-view-model:has(badge-shape.ytBadgeShapePromoted),
        ytd-browse yt-lockup-view-model:has(badge-shape.ytBadgeShapeSimpleBlueIcon path[d^="M6 .5A2.5"]),
        ytd-watch-flexy #secondary yt-lockup-view-model:has(badge-shape.ytBadgeShapePromoted),
        ytd-watch-flexy #secondary yt-lockup-view-model:has(badge-shape.ytBadgeShapeSimpleBlueIcon path[d^="M6 .5A2.5"]) {
            display: none !important;
        }

        /* "Most relevant" shelf at the top of Subscriptions. YouTube has no
           setting for it. Matched by page type, so it works in any language;
           the normal "Latest" grid below is a different element and stays. */
        ytd-browse[page-subtype="subscriptions"] ytd-rich-section-renderer:has(ytd-rich-shelf-renderer) {
            display: none !important;
        }
    `;

    // The looks, same as in styles/youtube-clean-interface.user.css.
    const lookCss = `
        /* ==========================================================
           SQUARE CORNERS
           Thumbnails, hover previews and duration badges are squared.
           Optional blocks at the end of this section are commented out;
           remove the surrounding comment markers to enable them.
           ========================================================== */

        /* Video / playlist thumbnails (home, search, sidebar, watch page) */
        ytd-thumbnail,
        ytd-thumbnail a.yt-simple-endpoint,
        ytd-thumbnail yt-image,
        ytd-thumbnail img,
        ytd-playlist-thumbnail,
        ytd-playlist-thumbnail yt-image,
        ytd-playlist-thumbnail img,
        ytd-moving-thumbnail-renderer,
        yt-thumbnail-view-model,
        yt-thumbnail-view-model img,
        yt-collection-thumbnail-view-model,
        [class*="ytThumbnailViewModel"],
        [class*="yt-thumbnail-view-model"],
        .yt-lockup-view-model__content-image,
        .ytLockupViewModelContentImage,
        .ytThumbnailOverlayProgressBarHost,
        .yt-thumbnail-bottom-overlay-view-model {
            border-radius: 0 !important;
        }

        /* Inline hover preview (video plays when hovering a thumbnail) */
        ytd-video-preview,
        #video-preview,
        #media-container.ytd-video-preview,
        #player-container.ytd-video-preview {
            border-radius: 0 !important;
        }

        /* Cards and lockups (hover highlight, containers) */
        ytd-rich-item-renderer,
        ytd-rich-grid-media,
        ytd-compact-video-renderer,
        ytd-video-renderer,
        .yt-lockup-view-model,
        .ytLockupViewModelHost {
            border-radius: 0 !important;
        }

        /* Duration / overlay badges on thumbnails (e.g. "31:41") */
        .yt-badge-shape,
        .badge-shape-wiz,
        .yt-thumbnail-overlay-badge-view-model,
        .ytThumbnailOverlayBadgeViewModelHost {
            border-radius: 0 !important;
        }

        /* OPTIONAL: square the main video player too
        #movie_player,
        .html5-video-player,
        .html5-video-container,
        video.html5-main-video,
        ytd-player,
        #player-container-outer,
        #player-container-inner {
            border-radius: 0 !important;
        }
        */

        /* OPTIONAL: square channel avatars too
        yt-img-shadow,
        #avatar,
        .yt-spec-avatar-shape,
        .yt-spec-avatar-shape__image {
            border-radius: 0 !important;
        }
        */

        /* ==========================================================
           VISUAL STYLING & TRANSPARENCY
           ========================================================== */

        .ytd-rich-item-renderer-highlight {
            background-color: unset !important;
            box-shadow: unset !important;
        }

        #description.ytd-watch-metadata,
        ytd-rich-metadata-renderer {
            background: transparent !important;
            background-color: transparent !important;
        }

        /* Flat buttons: no grey pill or outline */
        .yt-spec-button-shape-next--mono.yt-spec-button-shape-next--tonal,
        .yt-spec-button-shape-next--overlay.yt-spec-button-shape-next--tonal,
        .ytSpecButtonShapeNextMono.ytSpecButtonShapeNextTonal,
        .ytSpecButtonShapeNextOverlay.ytSpecButtonShapeNextTonal {
            background-color: transparent !important;
            border-color: transparent !important;
        }

        /* The glossy edge and the hover glow on buttons */
        .contribYtLightShapeHost,
        .ytSpecTouchFeedbackShapeHoverEffect {
            display: none !important;
        }

        /* No background on hover (buttons and left sidebar) */
        .ytSpecButtonShapeNextHost.ytSpecButtonShapeNextMono:not(.ytSpecButtonShapeNextFilled):hover,
        ytd-mini-guide-entry-renderer:hover,
        ytd-mini-guide-entry-renderer a:hover,
        ytd-guide-entry-renderer tp-yt-paper-item:hover {
            background-color: transparent !important;
        }

        .ytp-gradient-top {
            background-image: unset !important;
        }

        .ytp-gradient-bottom {
            display: initial !important;
        }

        * {
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
        }

        #frosted-glass {
            background: transparent;
        }

        .yt-interaction.down {
            background: transparent;
        }

        .stroke.yt-interaction {
            border: unset !important;
        }

        .fill.yt-interaction {
            background-color: transparent;
        }

        .yt-interaction.down .fill.yt-interaction {
            opacity: 0;
        }

        .ytSearchboxComponentInputWrapper,
        .ytSearchboxComponentInputContainer,
        .ytSearchboxComponentInputBox,
        .ytSearchboxComponentInputBoxDark,
        .shopping-timely-shelf {
            background: transparent !important;
            background-color: transparent !important;
        }

        .ytSearchboxComponentInputContainer {
            border: none !important;
            box-shadow: none !important;
        }

        .ytSearchboxComponentInputBox {
            border: none !important;
        }
    `;

    const style = document.createElement('style');
    style.textContent = lookCss + css + feedCss;
    (document.head || document.documentElement).appendChild(style);
})();
