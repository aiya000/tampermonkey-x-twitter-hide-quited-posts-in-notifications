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
   * Processes a single cellInnerDiv: hides it if it contains a quoted-post article.
   * @param {HTMLElement} cell
   */
  function processCell(cell) {
    const article = cell.querySelector('article[data-testid="tweet"]')
    if (article === null || !(article instanceof HTMLElement)) {
      return
    }
    if (isQuotedPostNotification(article)) {
      cell.style.display = 'none'
    }
  }

  /**
   * Processes a newly added DOM node by finding and evaluating any cellInnerDivs within it.
   * @param {Node} node
   */
  function processAddedNode(node) {
    if (!(node instanceof HTMLElement)) {
      return
    }
    if (node.dataset.testid === 'cellInnerDiv') {
      processCell(node)
      return
    }
    node.querySelectorAll('[data-testid="cellInnerDiv"]').forEach(cell => {
      if (cell instanceof HTMLElement) {
        processCell(cell)
      }
    })
  }

  /**
   * Scans the notifications feed and hides all quoted-post notifications.
   * Used for the initial pass on page load.
   * @param {HTMLElement} root
   */
  function processAll(root) {
    root.querySelectorAll('[data-testid="cellInnerDiv"]').forEach(cell => {
      if (cell instanceof HTMLElement) {
        processCell(cell)
      }
    })
  }

  const observer = new MutationObserver(mutations => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(processAddedNode)
    })
  })

  observer.observe(document.body, { childList: true, subtree: true })
  processAll(document.body)
})()
