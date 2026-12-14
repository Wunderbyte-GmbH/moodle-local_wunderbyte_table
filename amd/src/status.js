// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Tells screen readers the result of a filter, sort or search (WCAG 2.2 SC 4.1.3 Status Messages).
 *
 * The table is replaced completely on every reload, so a live region inside it would be a new node
 * each time and never announced. Instead, every table container gets one permanent live region
 * outside of the table. After a reload the user started, the record count of the new table
 * (e.g. "12 of 1192 records found") is copied into it. Tables without a count label say
 * "The list has been updated." The first load, pagination and other reloads stay silent.
 *
 * @module     local_wunderbyte_table/status
 * @copyright  2026 Wunderbyte GmbH <info@wunderbyte.at>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {debounce} from 'core/utils';
import {get_string as getString} from 'core/str';

const SELECTORS = {
    STATUS: '.wbt-table-status',
    COUNTLABEL: '.wb-records-count-label',
    RESETBUTTON: 'reset-filter-button',
    NORECORDS: '.norecordsfound',
};

// Only a reload the user triggered with a filter, the sorting or the search is announced.
const announcenextreload = {};

/**
 * The next reload of this table was started by the user and its result must be announced.
 *
 * @param {string} idstring
 * @return {void}
 */
export const announceNextReload = (idstring) => {
    announcenextreload[idstring] = true;
};

/**
 * Returns the live region of the table. It is created if it is not there yet.
 *
 * It is created by JS, so tables of other plugins with their own container template get it too.
 * It is placed before the container, not inside: some reloads (e.g. "Show all records") render
 * the whole container anew, and a new live region would not be announced.
 * It must be in the page before its text changes, otherwise screen readers do not announce it.
 *
 * @param {HTMLElement} container
 * @param {string} idstring
 * @return {HTMLElement}
 */
const getStatusRegion = (container, idstring) => {
    let status = document.querySelector(SELECTORS.STATUS + '[data-idstring="' + idstring + '"]');
    if (!status) {
        status = document.createElement('div');
        status.className = 'wbt-table-status wbt-sr-only';
        status.dataset.idstring = idstring;
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.setAttribute('aria-atomic', 'true');
        container.before(status);
    }
    return status;
};

/**
 * Gets the message for the current content of the table.
 *
 * @param {HTMLElement} table
 * @return {Promise<string>}
 */
const getMessage = async(table) => {
    const countlabel = table.querySelector(SELECTORS.COUNTLABEL);
    if (countlabel) {
        // The "show all records" button inside the label is a control, not part of the message.
        // The parts of the label are separated by " | " on the screen. Some screen readers read
        // the "|" aloud, so the parts become sentences: "1 of 24 records found. 1 filter(s) on: Username".
        const message = Array.from(countlabel.childNodes)
            .filter(node => !(node.nodeType === Node.ELEMENT_NODE && node.classList.contains(SELECTORS.RESETBUTTON)))
            .map(node => node.textContent)
            .join(' ')
            .split('|')
            .map(part => part.replace(/\s+/g, ' ').trim())
            .filter(part => part.length)
            .join('. ');
        if (message.length) {
            return message;
        }
    }
    const norecords = table.querySelector(SELECTORS.NORECORDS);
    if (norecords && norecords.textContent.trim().length) {
        return norecords.textContent.replace(/\s+/g, ' ').trim();
    }
    return getString('tableupdated', 'local_wunderbyte_table');
};

/**
 * Watches the table of the container and announces the result of a reload the user started.
 *
 * Called after every render of the table, see initializeComponents in local_wunderbyte_table/init.
 *
 * @param {string} selector
 * @param {string} idstring
 * @return {void}
 */
export const initializeStatus = (selector, idstring) => {
    const container = document.querySelector(selector);
    if (!container) {
        return;
    }

    const table = container.querySelector('#a' + idstring);
    if (!table || table.dataset.statusobserved) {
        return;
    }

    const status = getStatusRegion(container, idstring);

    const announce = debounce(async() => {
        if (!announcenextreload[idstring]) {
            return;
        }
        announcenextreload[idstring] = false;

        const message = await getMessage(table);

        // Empty the region first: after sorting, the count is often the same text as before,
        // and many screen readers do not announce a text that did not change.
        status.textContent = '';
        setTimeout(() => {
            status.textContent = message;
        }, 100);
    }, 500);

    const observer = new MutationObserver(announce);
    observer.observe(table, {childList: true, subtree: true});
    // A table that is new in the page was rendered by the reload itself.
    announce();
    table.dataset.statusobserved = true;
};
