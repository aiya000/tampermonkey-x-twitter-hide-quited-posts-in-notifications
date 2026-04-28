// ==UserScript==
// @name         X/Twitter - Hide Quoted Posts in Notifications
// @namespace    https://github.com/aiya000/
// @version      0.1.0
// @description  Hides quoted-post notifications from https://x.com/notifications
// @author       aiya000
// @match        https://x.com/notifications*
// @match        https://twitter.com/notifications*
// @grant        none
// ==/UserScript==

;(function () {
  'use strict'

  // TODO(Phase 2): Set your own account handle here to hide only notifications
  //   that quote your own posts. Currently all quoted-post notifications are hidden.
  const myHandle = ''

  /**
   * Returns true if the given tweet article is a quoted-post notification.
   * Quoted-post articles contain a div[role="link"] (the quoted-tweet card).
   * Regular tweet articles (replies, mentions) only contain <a role="link"> elements.
   * @param {HTMLElement} article
   * @returns {boolean}
   */
  function isQuotedPostNotification(article) {
    return article.querySelector('div[role="link"]') !== null
  }

  /**
   * Hides a quoted-post notification by hiding its cellInnerDiv wrapper.
   * @param {HTMLElement} article
   */
  function hideNotification(article) {
    const cell = article.closest('[data-testid="cellInnerDiv"]')
    if (cell === null || !(cell instanceof HTMLElement)) {
      return
    }
    cell.style.display = 'none'
  }

  /**
   * Scans the notifications feed and hides all quoted-post notifications.
   * @param {HTMLElement} root
   */
  function processNotifications(root) {
    const articles = root.querySelectorAll('article[data-testid="tweet"]')
    articles.forEach(article => {
      if (!(article instanceof HTMLElement)) {
        return
      }
      if (isQuotedPostNotification(article)) {
        hideNotification(article)
      }
    })
  }

  /** @type {ReturnType<typeof setTimeout> | null} */
  let throttle = null

  const observer = new MutationObserver(() => {
    if (throttle !== null) {
      return
    }
    throttle = setTimeout(() => {
      throttle = null
      processNotifications(document.body)
    }, 250)
  })

  observer.observe(document.body, { childList: true, subtree: true })
  processNotifications(document.body)
})()
