// ==UserScript==
// @name         X/Twitter - Hide Quoted Posts in Notifications
// @namespace    https://github.com/aiya000/
// @version      0.2.0
// @description  Hides quoted-post notifications from https://x.com/notifications
// @author       aiya000
// @match        https://x.com/notifications*
// @match        https://twitter.com/notifications*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

;(function () {
  'use strict'

  const handleKey = 'myHandle'

  /**
   * Returns the stored account handle, or null if not yet configured.
   * @returns {string | null}
   */
  function getStoredHandle() {
    return GM_getValue(handleKey, null)
  }

  /**
   * Prompts the user to enter their X/Twitter account handle and persists it.
   * Steps:
   *   1. Show an input dialog pre-filled with the current value
   *   2. Show a confirmation dialog
   *   3. On confirmation, save with GM_setValue
   */
  function promptSetHandle() {
    const current = getStoredHandle()
    const input = window.prompt(
      'あなたの X/Twitter アカウントハンドルを入力してください（@ 以降）\n' +
        '空のままにすると、全ての引用ポストを非表示にします。',
      current ?? ''
    )
    if (input === null) {
      return
    }
    const handle = input.trim()
    const message =
      handle === ''
        ? '未設定のまま保存します（全ての引用ポストを非表示にします）。よろしいですか？'
        : `「${handle}」で保存しますか？`
    if (window.confirm(message)) {
      GM_setValue(handleKey, handle)
    }
  }

  GM_registerMenuCommand('アカウントハンドルを設定', promptSetHandle)

  if (getStoredHandle() === null) {
    promptSetHandle()
  }

  /**
   * Returns true if the given tweet article is a quoted-post notification that
   * should be hidden.
   * - If a handle is configured: hides only quotes of that user's posts.
   * - If no handle is configured (empty string or null): hides all quoted posts.
   * @param {HTMLElement} article
   * @returns {boolean}
   */
  function isQuotedPostNotification(article) {
    const quotedCard = article.querySelector('div[role="link"]')
    if (quotedCard === null) {
      return false
    }
    const handle = getStoredHandle()
    if (handle === null || handle === '') {
      return true
    }
    return (
      quotedCard.querySelector(`[data-testid="UserAvatar-Container-${handle}"]`) !== null
    )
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
      hideNotification(article)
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
   * Scans the notifications feed and hides all matching quoted-post notifications.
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
