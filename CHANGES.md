## Version 3.4.1 (2026120901)
* Bugfix: `actforuser::get_foruserid()` checked the capabilities for acting for another user only for an id taken from the URL. The id in the shortcode argument `foruserid` was returned without a check, so every user who may post text in which shortcodes are replaced could have a list rendered for somebody else (e.g. `[allbookingoptions foruserid=5]`). The argument is now checked like the id in the URL: the id of another user is only returned when the current user holds one of the capabilities named by the caller, the own id always. Callers that name no capabilities keep the old behaviour for now and are counted and reported like before.
* Test: actforuser_access_test covers the shortcode argument `foruserid`: rejected without one of the capabilities and with an empty capability list, accepted with a capability and for the own id, fallback to the checked id in the URL, and the counting of callers without capabilities.

## Version 3.4.0 (2026120900)
* New feature: A table can define the page sizes its rows-per-page select offers with the new property `$table->rowcountselectoptions` (e.g. `[10, 25, 50, 100]`). Empty keeps the default list. See README.md ("Sticky Header, Infinite Scroll & Pagination").
* Improvement: Sortable column headers of the list template are reachable with the keyboard (WCAG AA): every sortable header holds a button (new partial `twtable_list_headercell.mustache`) which is focused with Tab and sorts with Enter or Space, the whole header cell is the click area and is highlighted on hover and focus, the header carries `aria-sort` with the current direction, and the two sort arrows stand behind the label in one box, the active direction highlighted and the inactive one with a contrast of at least 3:1 independent of the header colour. After sorting, the table is rendered anew; the focus is given back to the sort button of the same column so keyboard users do not land at the top of the page. Own list templates that do not include the partial keep the arrows before the label as before. In the card layout on narrow screens, where the header is not visible, its buttons are kept out of the tab order.
* Improvement: Templates that include `component_filter` as a parent template can fill two new blocks: `wbtfilterlabel` renders a visible label above a filter dropdown, `wbtfilterbuttoncontent` replaces the content of the dropdown button (by default the name of the filter).
* Bugfix: Screen readers hear the result of filtering, sorting and searching a table (WCAG 2.2 SC 4.1.3 Status Messages). Before, only filter changes were announced, and only in tables with filters; after sorting or searching the new number of records stayed silent. The new AMD module `local_wunderbyte_table/status` creates one polite live region per table in front of the table container, so it also works in tables without filters, in containers of other plugins and when the whole container is rendered anew. Filter, sort, search and "Show all records" announce the result once, e.g. "12 of 1192 records found. 1 filter(s) on: Username"; tables without a count label say "The list has been updated." (new string tableupdated). The region is emptied first, so the same count after sorting is read again. "No records found." after a reload has no role="alert" any more, so it is not read twice. (accessibility re-audit, point 70)
* Bugfix: The filter area of a table is a named region (role="region" on the aside, named "Filter"). An aside alone is a complementary landmark, which must not be inside the main landmark. Tag, classes and id stay the same, so existing CSS and JS keep working. (accessibility re-audit, point 67)
* Bugfix: The button that switches the sort order in the card view has no technical title ("changesortorder-<id>") any more, which was shown as a tooltip and read by some screen readers; its accessible name is the aria-label. (accessibility re-audit, point 73)
* Bugfix: The info popover next to the search field opens above the icon, or below it when there is no room above. The placements for Bootstrap 4 and Bootstrap 5 had been mixed up in 3.3.7, and the Bootstrap 5 fallback placement contained a typo.
* Test: New Behat test table_status.feature (the announcements after filtering, sorting, searching and "Show all records", and the filter region). sorting.feature finds the sort order button next to the select field instead of by its removed title.

## Version 3.3.9 (2026120200)
* New feature: Tables declare who may load them. The new methods `declare_public_access()`, `declare_access_for_logged_in_users()`, `declare_access_by_capability($capability, $context)` and `declare_access_by_callback([$classname, $methodname], $args, $context, $capability)` (for audiences that do not follow from a capability: own data, team members, teachers of one item) state the audience of a table in the code that builds it. The declaration is checked on every request that loads the table from the cache (load_data, execute_action, download.php) through the new method `require_access()` and is part of the table cache hash, so tables with the same sql but another audience never share a cache entry. Tables without declaration keep working with the default (every logged in user with local/wunderbyte_table:canaccess) and tell developers about the missing declaration with a debugging message on regular page requests. See README.md ("Security").
* Improvement: `actforuser::get_foruserid()` takes the capabilities that allow acting for another user as third argument: a list of capability names (checked in the system context) and/or capability => context pairs. The id of another user taken from the URL is only returned when the current user holds one of them, the own id always. Callers that pass nothing are not checked yet, get a developer debugging message on regular page requests and have to be changed; this mode will be removed.
* Improvement: The cache key of the sql of a table is a sha256 hash instead of crc32, so two different queries can no longer end up under the same key.
* Bugfix: The template and the number of rows per page a user chose changed the table of all other users: both actions wrote the choice into the cached table object, which is shared by everybody who sees a table with the same sql. The choices are personal now (user preferences `wbtable_chosen_template_<uniqueid>` and `wbtable_pagesize_<uniqueid>`) and are applied on every request on top of the shared definition, which is never changed. Only templates the table offers in its switcher can be chosen, the number of rows is limited to 1 to 1000, and downloads and infinite scroll ignore the chosen number of rows. Tables that arrange their columns differently per template (subcolumns, card areas) implement the new hook `apply_template_layout($template, $viewparam)`, which is called on every request with the template of the current user.
* Bugfix: A user who has not chosen a view gets the view the table definition marked as selected in its template switcher, also when several views share one template and differ only in the view parameter. The definition remembers its selected view (`definedswitchtemplate`), because the selected flags of the switcher are set per user when the table is rendered and could not tell it later.
* Bugfix: Action buttons below a table (e.g. "Unsubscribe" in the bookings tracker of mod_booking) disappeared as soon as the table was reloaded via ajax: on paging, on changing the number of rows, on sorting or filtering. The other way round, a user could get buttons after a reload that the page had not shown to them (the action itself was still refused by the capability check of the plugin). The table object is cached once for all users who see a table with the same query, including the action buttons of the user who opened it first, while plugins add these buttons depending on the capabilities of the current user. The page itself showed the right buttons, every reload those of the cached table. The action buttons of each user are now cached next to the shared table and used on reload.
* Bugfix: Table actions (webservice execute_action) are authorised in the context the table was built for and with the access rule of the table, like the data of the table; before, the capability was checked in the system context and an unauthorised call answered with an empty table instead of an exception. On tables that do not require login, visitors who are not logged in can only execute the actions the table declares as public (new property `publicactions`, by default the number of rows per page and the template switch, which only change how the table is displayed); every other action answers "You are not logged in".
* Bugfix: The web services of the filter editor (get_filter_fields, get_filter_specific_fields, get_filter_column_data) require the capability local/wunderbyte_table:canedittable like the editor itself; before, any logged in user could call them directly.
* Bugfix: The setting "Hide all filters that cause the cache to be bypassed" never had an effect, because it was read under a misspelled component name. With the setting active, a skipped filter also left an opened bracket in the sql of the filter; the decision to skip a filter is now taken before anything is added to the query for its category.
* Test: New PHPUnit test actionbuttons_per_user_test (two users with different action buttons share one cached table; a reload keeps the buttons of the user who reloads, in both orders, also via the load_data webservice and on repeated reloads).
* Test: New PHPUnit tests access_declaration_test (the declarations, the access check with capability and callback, the cache hash per audience, the debugging message for tables without declaration), execute_action_access_test (actions in the context of the table, public actions for visitors), filter_services_access_test (the filter editor services refuse users without the capability), actforuser_access_test (the id of another user from the URL only with one of the named capabilities) and display_preferences_test (the template and the number of rows of one user do not change the table of another user, the defined view for users without a choice). caching_test covers the setting to hide filters that bypass the cache.

## Version 3.3.8 (2026112500)
* Improvement: Table download: a read error of the database while the rows of the table are queried or counted is thrown as `local_wunderbyte_table\local\exception\download_query_exception`. It is a `dml_read_exception` (same message, SQL and debug info, the original error is kept in `$original`), so nothing changes where nobody reacts to it. Download scripts can use it to tell the query of the table, the only one that reads all rows at once, apart from read errors of other queries (e.g. the ones a column runs for every row), for instance to ask the user to narrow a very big table down.
* Bugfix: Datepicker filter: a table whose only filters are datepickers did not show its filters at all. Every table starts with the filter panel switched off, and adding a filter switches it on; the datepicker did not do that, so its filters only appeared when the table also had a filter of another type.
* Bugfix: Table download: when something failed while the rows were queried or formatted (a database error such as a timeout on a very large table, an exception in a column, PHP running out of memory), the browser still received the file: an empty CSV, a spreadsheet Excel refuses to open ("file format or file extension is not valid") or the error page saved under the name of the file. The file was announced to the browser as soon as the download was requested, before any row was read, and a database error of the query was even caught, so the download went on without rows. The file is now only started once all rows are queried and formatted. An error before that stops the download with the regular Moodle error page and is written to the PHP error log. Displayed tables are unchanged.
* Bugfix: Table download without rows (e.g. a search without results): the CSV file was empty and the spreadsheet formats were invalid, because the header row was only written together with the first row. The download now delivers a valid file with the header row.
* Test: New case in datepicker_test (adding a datepicker switches the filter panel on).
* Test: New PHPUnit test download_error_test (requesting a download does not start the file; a failing query, a failing count and an exception in a column stop the download before the file is started; a failing query or count is thrown as download_query_exception, a read error of a query of a column keeps its type; downloads with and without rows deliver the header row; a displayed table still reports a failing query in place of its rows).

## Version 3.3.7 (2026112000)
* Improvement: Wide tables: only the table itself scrolls horizontally now. Before, the whole table container scrolled, so the action buttons, the pagination and the selector for the number of rows moved out of view together with the columns. The table sits in a scroll box of its own (`wunderbyte-table-scrollbox`), everything around it stays in place.
* Improvement: The info popover next to the search field (the list of columns that are searched) opens below the icon, or above it when there is no room, instead of to the right or left. At the side it was cut off or covered the table on narrow screens.
* Bugfix: Hierarchical filter: long category names and option labels ran out of the filter menu and pushed the caret out of view, because the category button could neither wrap nor shrink. Labels of all list filters (standard, hierarchy, tree) now wrap inside the menu and break only inside words that do not fit on a line of their own, instead of breaking at any character.
* Bugfix: Browsers filled the search field of a table with a saved username, which filtered the table without the user having typed anything. The search field now has `autocomplete="off"`.
* Test: The new PHPUnit test upgrade_savepoints_test checks the version numbers in db/upgrade.php: every step ends with the savepoint of its own number and the numbers only go up, the highest step is not above the plugin version, and steps that are not part of the last release (the git tag with the highest plugin version) have a number above it. The last check needs the git tags and is skipped without them.

## Version 3.3.6 (2026111600)
* New feature: Priority of the search results with the new method `define_priority_columns()`: while the fulltext search is used, rows whose priority column equals the search text or contains every word of it come first, column by column, then all other results. Without priority columns the order of the results is unchanged. See README.md ("Priority of the search results").
* Improvement: The translation of stored customfield values into display values for the fulltext search is now the method `get_sql_resolved_value()`, so the search and the new result priority share one implementation. No change in behaviour.
* Test: New PHPUnit test `searchpriority_test` for the priority of the search results.

## Version 3.3.5 (2026110200)
* Bugfix: The automatic page reload after a purged table cache (errorcode tablecacheexpired) no longer fires while a Bootstrap modal or an open collapsible inside a table container is shown - it waits until the overlay is closed. Before, a table reload failing behind an open overlay reloaded the whole page at once, which tore down e.g. the pre booking pages of mod_booking right after they opened (the backdrop went dark and the list came back). (Wunderbyte-GmbH/moodle-mod_booking#1656)
* Bugfix: Reduced jQuery dependencies.
* Bugfix: Fix broken modals, wait until open modal is closed to reload content.

## Version 3.3.4 (2026102200)
* Improvement: Moodle 5.3 compatibility - use core_external\* classes instead of the deprecated global external_* classes (MDL-81225).

## Version 3.3.3 (2026090100)
* Bugfix: The deterministic sort tiebreaker broke tables whose select list exposes no "id" column (dml_read_exception, the table was not rendered at all) or several "id" columns (ambiguous ORDER BY). The tiebreaker is now derived from the select list as a qualified column and skipped entirely when the column is not exposed. (#155)
* Bugfix: The refactor of the group-by handling caused ordering issues. (#155)
* Test: The scoped customfield lookup test uses the core_course/course scope instead of mod_booking/booking - the lookup under test is component-agnostic, and the fixture generator needs an installed customfield handler, which mod_booking cannot provide on a standalone CI run.

## Version 3.3.2 (2026081801)
* Improvement: The filter build resolves the customfield field controller of a column once per column instead of once per filter VALUE - for filter columns without a matching customfield (e.g. a teachers filter with a json sort attribute) every single value fired its own DB lookup, 224 identical queries for 224 values during one cold filter build.
* Improvement: Resolving the customfield field controllers of one component/area scope (e.g. all booking customfield columns and filters of a table) now costs one single bulk query per request instead of two queries per shortname - the per-shortname lookup no longer re-reads the row it already holds by id, and the first scoped lookup loads all fields of the scope at once.
* Bugfix: Guard against tables without filter settings (null categories) when reducing filters for specific columns.

## Version 3.3.2 (2026081800)
* New feature: New setting "Create PDF/A-2b compliant PDFs" (local_wunderbyte_table/pdfaenabled, off by default) - the single switch for the template based PDFs of mod_booking and local_shopping_cart; read via `pdfa_pdf::enabled()`.
* New feature: PDF/A-2b capable TCPDF wrapper `local_wunderbyte_table\local\pdf\pdfa_pdf` for template based PDFs (used by mod_booking and local_shopping_cart): core fonts are mapped to the embeddable GNU FreeFonts, font subsetting and stream compression are kept enabled, CMYK JPEGs are converted to RGB. Images referenced by URL are downloaded once per document with Moodle's curl (proxy and cURL security settings apply); an image that cannot be loaded is skipped instead of aborting the document.
* Improvement: PDF/A support is now available as trait `local_wunderbyte_table\local\pdf\pdfa_trait` (inert until enable_pdfa() is called, so existing TCPDF based classes keep their output byte-for-byte unless a plugin switches PDF/A on); `pdfa_pdf` uses the trait and stays the always-on variant.

## Version 3.3.1 (2026081700)
* Bugfix: When the encodedtables cache was purged while a page was open (e.g. mod_booking's midnight purge of the day-bucketed table caches, an instance edit or an admin cache purge), the next table interaction failed with the coding error "Expected instance of wunderbyte_table, got boolean" printed below the table. The webservices now throw a proper moodle_exception (errorcode tablecacheexpired) and the JS reacts with a one-off automatic page reload (loop-guarded via sessionStorage), which re-renders and re-caches the table - users no longer see an error at all. Also covers action buttons and the download endpoint.

## Version 3.3.0 (2026081000)
* Improvement: Add support for Moodle 5.2.
* Improvement: Better checkbox layout.
* Bugfix: Repair the logfiltercaches debug logging (sql column written, no duplicate rows, atomic counters).

## Version 3.2.9 (2026073000)
* Improvement: Accessibility improvements of wunderbyte table filters.
* Bugfix: Fix overflow bug of filters.

## Version 3.2.8 (2026072400)
* Bugfix: The bundled PhpWord wrote inline line breaks (e.g. from <br> in HTML) as a bare <w:br/> directly inside the paragraph - schema-invalid OOXML that Microsoft Word silently drops (dates in the mod_booking sign-in sheet stuck together on one line). The break is now wrapped in a run (<w:r><w:br/></w:r>), as current upstream PHPWord does.

## Version 3.2.7 (2026072000)
* Improvement: Accessibility and readability of font.
* Bugfix: return_encoded_table only skipped caching the table object if the pagesize key was still cached - after a partial cache loss the table was never cached again and every webservice call using the table hash (e.g. load_data after action buttons like presence/notes in mod_booking report2) failed permanently with "Expected instance of wunderbyte_table, got boolean". The table object is now re-cached whenever it is missing.
* Bugfix: The foruserid is now part of the idstring (and the idstring is always recreated from the sql), so tables rendered for different users - e.g. by the cashier - never share a cache entry, even when their sql is identical and the caller does not include the userid in the uniqueid. Note: this changes all idstrings once, so table settings saved in the db (keyed by the table hash) have to be saved again.

## Version 3.2.6 (2026071500)
* New feature: New multilevel treefilter with indented levels (Bootstrap 4 and 5), top-down cascading checkboxes and valid HTML list rendering.
* New feature: Add a new toggle filter for customfields.
* Test: Extend info and tests about exactcolumn- and customfieldfilter.
* Test: Experimental behat scenario for filter.

## Version 3.2.5 (2026071300)
* New feature: The fulltext search now also searches the display values resolved by the wbt_field_controllers (e.g. select labels or dynamicformat data) when a customfield is used as fulltext search column, not only the stored keys. New API wbt_field_controller_info::get_resolved_value_mapping and return_sql_for_resolved_value.
* Bugfix: PHP_EOL only exploding \n => now also works with \r\n.
* Bugfix: Supersede stale in-flight table loads instead of dropping new ones, so a table refresh requested right after a mutation can no longer be overwritten by a stale pre-mutation response.

## Version 3.2.4 (2026070300)
* Improvement: Accessibility improvements for filters and more.
* Improvement: Memorize dynamicsql resultset to fix per-row N+1 in dynamic customfields.
* Improvement: str_replace so db doesn't trim mlang tags.
* Improvement: Add wbtable-actionbuttons-container and adjust margins for better layout.
* Bugfix: Fix bug in hourlist/weekdays filter.
* Bugfix: Fix type error when multiselect customfield value reaches text controller.
* Bugfix: Show countlabel of tables also when filters find no records.

## Version 3.2.3 (2026061800)
* Improvement: Replace the alloptionshierarchicalfilter class with a reusable show_all_options() flag on the filter types (hierarchicalfilter, customfieldfilter and standardfilter). Default behaviour is unchanged.
* Bugfix: Hierarchical filters used on a plain column (without set_sql_for_fieldid) are displayed again - their options are fetched from the column instead of the custom field data table.
* Make countlabel properties private to prevent misconfiguration

## Version 3.2.2 (2026061600)
* Improvement: Enable overwriting of countlabel
* Improvement: New filter type to allow display of empty categories
* Bugfix: Pass an explicit context to avoid relying on $PAGE->context, which may not be set in web service or CLI contexts
* Bugfix: Update filtersearch on ajax

## Version 3.2.1 (2026060100)
* New feature: Add possibility to restrict allowed download formats.
* Improvement: Still show remove filter button.
* Improvement: Add css class to easily style or hide specific filters.
* Improvement: Lots of little fixes for better accessibility.

## Version 3.2.0 (2026050100)
* Bugfix: Fix potential sql injection

## Version 3.1.4 (2026042100)
* Improvement: Limit autoscroll even further.
* Improvement: Reload tables on tab switch.

## Version 3.1.3 (2026041400)
* Improvement: replaced modal factory with core modal.
* Bugfix: skipping format string if numeric to prevent float to int conversion.
* Bugfix: Allow int as key of dynamicfields.
* Bugfix: autoreload does not force scroll to top.
* Bugfix: autoscroll working correctly.

## Version 3.1.2 (2026032600)
* New feature: Implement date custom field controller.
* Improvement: Get rid of legacy code for moodleversionminfourtwo CSS stylings.
* Improvement: No automatic reload of tables with an open modal.
* Improvement: On browser Back or tab switch WB Tables are always reloaded to reflect an update which happened at a different place.
* Bugfix: Do not reload tables for hidden containers.
* Bugfix: Don't reload all tables when an open bootstrap collapsible is present.
* Bugfix: Also catch null in date field controller.
* Bugfix: catch null customfield values.
* Bugfix: Static singleton needs component and area in keys.
* Bugfix: Fix bug in select (dropdown) custom field controller when nothing is selected.

## Version 3.1.1 (2026030900)
* New feature: Introduce new checkbox custom field controller.
* Improvement: Remove customfields info array functionality as it belongs to mod_booking.
* Improvement: Make sure field controllers use component and area correctly.
* Improvement: No empty strings in imploded dynamic field controller return values.

## Version 3.1.0 (2026022400)
* Bugfix: Fix intrange filter.
* Bugfix: Fix filters when table uses pagination.

## Version 3.0.9 (2026021600)
* Improvement: More reliable way of cleaning params.

## Version 3.0.8 (2026020501)
* Revert "Hotfix: Hierarchical filter remains base class". Use new customfieldfilter class as parent.

## Version 3.0.7 (2026020500)
* Bugfix: Make sure all filters work again after sql bugfix

## Version 3.0.6 (2026020300)
* Bugfix: Fix possible SQL injection bug.

## Version 3.0.5 (2026011500)
* Improvement: Make sure field controllers work with multi-selection in dynamic custom fields and return values (not keys).
* Improvement: Apply filter on download by default.
* Improvement: Add performance class and measurements.
* Bugfix: Moodle 5 bootstrap fix.
* Bugfix: Cleaning param now works also with :userid, syntax.
* Bugfix: Fix lazyout measurement.

## Version 3.0.4 (2025121700)
* Improvement: Hierarchical filters work with custom fields when they are not joined to the main table.
* Improvement: FALLBACK: If argument 'urlparamforuserid' is not set, we still try to use 'userid' parameter from URL.
* Bugfix: Filterview Shortcode Moodle 5 Fix.
* Test: Add a new PHPUnit test case to verify that the hierarchical filter works on custom fields without joining them in the main query.

## Version 3.0.3 (2025121001)
* Improvement: Set the default value of the hideallfiltershavingbypasscache setting to 1.

## Version 3.0.2 (2025121000)
* Improvement: Make sure the encoded table is from the right class. Throw error if not.
* Improvement: New possibility to store customfields info array in table class.
* Improvement: Various adjustments for Bootstrap 5 compatibility.
* Bugfix: Re-index the array that holds the filters after removing some filters.
* Tests: New PHPUnit test to cover more methods in customfieldfilter class.
* Tests: New PHPUnit test to cover get_data_for_filter_options method of class customfieldfilter.

## Version 3.0.0 (2025120101)
* Improvement: Now supporting Moodle 4.5+ (skipped support for Moodle 4.1 - 4.4).

## Version 2.0.63 (2025120100)
* Improvement: Add a new property ($bypasscache) to filters to prevent caching when any filter has this property set to true.
* Improvement: Add property to determine whether to count keys of each option in custom field filter.
* Improvement: Use user-injected options as the data to be shown for the custom field filter when $countkeys is set to false.
* Improvement: Add property to determine whether to use ILIKE or = operator to filter out the results in customfieldfilter.
* Improvement: Add a new property to store the userid in the WB_Table instance.
* Improvement: Add a new helper to get the parameter name that holds the user ID from $args.
* Improvement: Add privacy provider (see pull request #59).
* Improvement: Get foruserid from arguments or optional params.
* Bugfix: Fix the condition that checks whether the foruserid argument is an integer.
* Tests: New PHPUnit test to check how a filter affects reading data from the cache.
* Tests: Extend customfield filter tests.
* Tests: New test to cover actforuser.

## Version 2.0.62 (2025103100)
* New Feature: New filter type 'customfieldfilter'.
* Improvement: New filter type to improve performance of query execution.
* Improvement: Implement function get_data_for_filter_options.
* Improvement: Fall back to the get_db_filter_column function when the field ID cannot be found.
* Improvement: Add ample usage of custom filter to the demo file.
* Bugfix: Use a query with a condition on cff.shortname if the user provides a custom SQL query.
* Bugfix: Fallback on get_db_filter_column when a custom SQL is provided.
* Bugfix: Resolve the error in the GitHub Action related to the profile_save_data function.

## Version 2.0.61 (2025100100)
* New Feature: exact column filter.
* Improvement: Don't trigger table viewed event (for performance improvement)

## Version 2.0.60 (2025091700)
* Improvement: Code quality - remove multiple empty lines and minor code quality improvements.

## Version 2.0.59 (2025080900)
* Improvement: Add aria attributes for filterbutton
* Bugfix: Correct returntype for loading tables with requirelogin
* Bugfix: Wrong check for existing toggle fixed

## Version 2.0.58 (2025080400)
* Improvement: Add support of unix timestamp fields for intrange filter.

## Version 2.0.57 (2025073100)
* Improvement: Optional Scroll to container

## Version 2.0.56 (2025072400)
* Bugfix: fix undefined property, fallback for gotopage
* Improvement: Fokus for elements in filter

## Version 2.0.55 (2025071800)
* New Feature: Go to page added
* Improvement: mobile view styling
* Improvement: Possibility to disable scrolling at tablereload

## Version 2.0.54 (2025070800)
* Bugfix: More specific selector for hierarchychild-checkbox

## Version 2.0.53 (2025070700)
* Improvement: Hierarchy filter select behaviour
* Bugfix: No filtercount for hierarchy filter
* Tests: New behat scenario: WB_table settings: control presence of strings on all settings page
* Tests: fix inclusion of behat_base class
* Tests: linting: fix phpunit coverage warnings

## Version 2.0.52 (2025061700)
* Improvement: Accessibility - Sort Table on Enter
* Improvement: Accessibility - Scroll into view with Navbar
* Improvement: Add selectable 5 rows to pagecounter
* Tests: Validate settings page

## Version 2.0.51 (2025060600)
* Improvement: Switch to reusable moodle-plugin-ci.yml workflow.
* Improvement: Accesibility - Focus on Filters.
* Bugfix: Fix strings for AMOS.

## Version 2.0.50 (2025052700)
* Improvement: Enable table container to be reloaded entirely if needed

## Version 2.0.49 (2025052000)
* Improvement: Make sure adding filters does not destroy table settings and includes various small improvements
* Improvement: Hierarchy filter checkbox layout changes
* Improvement: Add checkbox for hierarchical category
* Improvement: Add hierarchical filter to demo
* Improvement: Datepicker merging
* Bugfix: Rename group to subdatepicker_group.
* Bugfix: Data adjustment
* Bugfix: Better placement for allowed column check (SQL columns only)
* Bugfix: Fixes for custom filters – missing empty checks, etc.
* Bugfix: Add custom filter button to template for cards container
* Tests: Add new PHPUnit test method test_require_access()
* Tests: Fix timezone issues in weekdays/hourlist test
* Tests: Scenario for WB_Table navigation – switch view templates

## Version 2.0.48 (2025043000)
* New feature: Button to add individual filters can now be added in table settings for each table.
* Improvement: Make sure adding filters is only possible for allowed SQL columns.
* Improvement: All filter implemented and tested.
* Improvement: Remove legacy code.
* Improvement: Split datepicker class.
* Improvement: Hierarchy filter implementation.
* Improvement: Filter form.
* Improvement: Refactoring class structure.
* Improvement: Validation manager setup.
* Improvement: Separate Moodle divs.
* Improvement: Edit and add key value pair.
* Improvement: Edit filter key value pair.
* Improvement: Restructure to column manager.
* Improvement: Add filter form.
* Improvement: Allow table to be scrolled horizontally and add more space for right-sided components.
* Improvement: Better filter sizes and reduce gaps.
* Improvement: Add encodedtable in template for tests.
* Bugfix: Fix weekdays strings.
* Bugfix: Fix type error in unit tests.
* Bugfix: Fix unit tests for filter types.

## Version 2.0.47 (2025040800)
* Bugfix: Make sure switcher remembers selected template for table is encoded.

## Version 2.0.46 (2025040300)
* Improvement: Add classes to template switcher mustache.
* Bugfix: The hourlist and weekdays filters displays available intervals/weekdays now correctly.
* Bugfix: Wrong type for showpagination.
* Tests: Improved phpunit test.
* Tests: Improved BEHAT tests.

## Version 2.0.45 (2025040100)
* New feature: Switch between table templates (individually for each user).
* Bugfix: Display demp form instead in demo.php
* Bugfix: use format_text instead of format_string on textarea.

## Version 2.0.44 (2025030400)
* Improvement: unify field controller
* Bugfix: correctly apply format string to values from customfields and return values.
* Bugfix: Correctly return value for wbt_field_controller base fields

## Version 2.0.43 (2025022600)
* Improvement: New get_values_array() function for customfields.
* New feature: Add possibility to show download button at bottom of table.
* Bugfix: Field property of field controller can be accessed directly without getter.
* Test: Add test to verify sortorder in infinite scroll environment

## Version 2.0.42 (2025021800)
* New feature: Callbackfilter
* New feature: Introduce sortable classes to allow sort specific sql and caches
* Improvement: Possibility to turn off caching
* Tests: Add automatic tests for callback filtering and new standard sortable class
* Tests: Add phpunit test for testing standard filter

## Version 2.0.41 (2025021200)
* Set minlength to 1 (to also consider input of "AI" in fulltextsearch).

## Version 2.0.40 (2025012900)
* Bugfix: Avoid empty get_in_or_equal error in function instantiate_by_shortnames of wbt_field_controller_info.

## Version 2.0.39 (2025012200)
* Bugfix: Hierarchical filter search in menu (#75).

## Version 2.0.38 (2025011602)
* Bugfix: Make sure that field controller is only applied if the string is not yet localized and sorted with sortedarray.
* Bugfix: Make sure we use the correct language prefix for storing filter & such
* Improvement: Apply timezone offset for hourlist filter.

## Version 2.0.37 (2025011601)
* Bugfix: Fixes for filters using wbt_field_controller.

## Version 2.0.36 (2025011600)
* Bugfix: Fix README - table setting is called "addcheckboxes".
* Bugfix: Add fallback for field controller, so we always have at least the text controller.

## Version 2.0.35 (2025010900)
* Improvement: Implement generic classes for customfields in wunderbyte table and get the string values to be shown in filter from field controller.
* Improvement: Do not show rows for empty or not found values.
* Improvement: Add field controllers for text and textarea and return text controller as fallback.
* Bugfix: Add missing import of wbt_field_controller_info.
* Bugfix: Correct searchfield SQL for elder moodle with mysql #68.
* Bugfix: Custom field dynamic needs its own field controller as customfield dynamic might not be installed.

## Version 2.0.34 (2024121200)
* Bugfix: Datepicker filter correctly applying enddate & unset Datepicker correctly

## Version 2.0.33 (2024120500)
* Improvement: change filterview template.
* Bugfix: hourlist filter.

## Version 2.0.31 (2024112800)
* New feature: Add possibility to pass any template data.
* Bugfix: Correct id for filter checkbox & label.
* Bugfix: "Cannot read properties of null (reading 'childNodes')" JS error.
* Bugfix: Grunt JS.

## Version 2.0.30 (2024112500)
* Improvement: Add support for Moodle 4.5.
* Bugfix: Correctly update URL from search (#67).
* Bugfix: Correctly apply filtercount to hierarchical filter.
* Bugfix: Do not apply intrange filter when there is no string to explode.

## Version 2.0.29 (2024112000)
* Bugfix: Fix grunt "file is stale" errors.

## Version 2.0.28 (2024111900)
* Bugfix: Fix typo (dot instead of comma) breaking sortable columns and tests.
* Bugfix: Add missing data-type for wb_action_button.

## Version 2.0.27 (2024111100)
* Improvement: Filterview flip arrows on collapse.

## Version 2.0.26 (2024102900)
* Bugfix: Fix action button selector.
* Improvement: Change PNG to SVG in filterview template.
* Tests: Adjust behat scenarios.

## Version 2.0.24 (2024102100)
* Improvement: Extend tests for filters
* Improvement: Scroll to upper margin on page switch
* Bugfix: Apply hierarchical filter
* Bugfix: Fix standardfilter, especially for explode
* Bugfix: Correctly count values for filters

## Version 2.0.23 (2024101600)
* Bugfix: Strip leading zeros from intrange filter input
* Bugfix: standardfilter for ints (ids etc)
* Bugfix: Correctly count values for explode filter
* Bugfix: display filtercount label for standardfilter correctly

## Version 2.0.22 (2024101101)
* Improvement: Added support for filterview mobile changes
* Bugfix: Fix wrong calculation of morethanonetable
* Bugfix: Fallback for empty variables in timespan filter

## Version 2.0.21 (2024101100)
* Bugfix: Filter for json dataattributes
* Bugfix: Fallback empty calendar

## Version 2.0.20 (2024100900)
* Bugfix: Avoid pipe if no filter/searchtext is selected
* Bugfix: Fallback for empty data in event

## Version 2.0.19 (2024100701)
* Bugfix for filters addressing two columns
* Bugfix: fetch other data from event correctly

## Version 2.0.18 (2024100700)
* Bugfix: Don't throw an error just because a column is not supported by the datepicker.

## Version 2.0.17 (2024100400)
* Improvement: Support shownopagination
* Improvement: Add suppress functionality
* Bugfix: Avoid accessing missing key in array

## Version 2.0.16 (2024100100)
* Improvement: filterview with two columns
* Bugfix: Apply filter to url for tables with search
* Bugfix: write searchtext into search field on reload via url

## Version 2.0.15 (2024092600)
* New Feature: filtertype intrange

## Version 2.0.14 (2024092300)
* Improvement: possibility to allow searchbutton in template

## Version 2.0.13 (2024091000)
* Improvement: make filters able to break line

## Version 2.0.12 (2024090300)
* Bugfix: Make sure that current filter state is also noticed by js. Support for hierarchical filters on url output
* Bugfix: Delete last href call to anchor, which led to jump in page

## Version 2.0.11 (2024081900)
* New Feature: Show counter for checked filters directly on the label
* Improvement: Sort strings alphabetically.

## Version 2.0.10 (2024071900)
* Bugfix: Revert changes for node replacement in init.js.

## Version 2.0.9 (2024071800)
* Improvement: Add possibility to define message on submitbutton for dynamicform
* Improvement: Avoid scrolling when using pagination links.

## Version 2.0.8 (2024070700)
* Improvement: Always explode multi entry strings, even when they are int values
* Improvement: Add possibility to return message on Form (Add message AND success value!)
* Improvement: Add show filter button functionality

## Version 2.0.7 (2024061200)
* Improvement: New filterdesign.
* Improvement: Name attribute added to toggle filter button (accessibility).

## Version 2.0.6 (2024042600)
* Bugfix: Fix hourlist filter for timezone (bugs with summer time / winter time remain).
* Bugfix: Fix MariaDB SQL errors with reserved keywords.

## Version 2.0.5 (2024042200)
* Bugfix: Fix strings for AMOS.
* Bugfix: MariaDB does not allow alias in DELETE statement.

## Version 2.0.3 (2024041000)
* Improvement: Update callback to purge caches and delete filter and sql hashes
from DB when allowedittable is turned off or on.

## Version 2.0.2 (2024040200)
* Improvement: Triggering reload on all tables will now reload all rows of an infinite table.

## Version 2.0.1 (2024032700)
* Improvement: Show spinner when we trigger ajax call.
* Improvement: Add "apply filtersetting" to download table.
* Bugfix: Remove console logs that had null pointer problems.

## Version 2.0.0 (2024032500)
* New feature: Now you can individually configure filters and settings for each Wunderbyte Table.
(Setting has to be turned on in config settings of Wunderbyte Table.)
* Improvement: Lots of little improvements that were necessary to get new settings to work correctly.

## Version 1.9.18 (2024031800)
* Improvement: New filter classes for better handling of filters
* Improvement: First steps to edit filter on the fly (experimental)
* Improvement: Add generic reordering of list items (experimental)

## Version 1.9.17 (2024031400)
* Improvement: More explanation on how to integrate a form.
* Improvement: Add demo how to order by default for more than one columns.
* Bugfix: Fix string confusion (English, German) - closes #51.
* Bugfix: Namespace.

## Version 1.9.16 (2024022900)
* Improvement: Show cards right next to each other (CSS fix).
* Bugfix: Add missing cache definitions.

## Version 1.9.15 (2024022600)
* Improvement: Better layout (margins) for filter search.

## Version 1.9.14 (2024022300)
* Improvement: Add correct context handling for table.
* Improvement: Make search in columns optional.
* Improvement: Make no context compatible with existing automated tests.

## Version 1.9.13 (2024022200)
* Bugfix: Use SORT_ASC as default sort order when return_current_sortorder() returns null.

## Version 1.9.12 (2024021900)
* Improvement: Better handling of pagination cache.
* Improvement: More efficient cache handling.
* Bugfix: Fix a behat scenario.
* Bugfix: Fix JSON for template.
* Bugfix: Revert "Improvement: Constructor may not be overriden".

## Version 1.9.11 (2024021600)
* Improvement: Constructur can not be overriden anymore to prevent unwanted caching.
* Improvement: Filter default values can be set via strtotime function
* Improvement: Add debugging option via db

## Version 1.9.10 (2024012900)
* Improvement: Add more fields to WB table for better debugging.
* Bugfix: Fix switch statement in edit filter.

## Version 1.9.9 (2024012405)
* Improvement: New filter handling and new setting to store filter settings to DB. (#47)

## Version 1.9.8 (2024012400)
* Bugfix: Correct display of filtered records on pages.

## Version 1.9.7 (2024011600)
* Bugfix: Avoid error for not supported dbfamilies.
* Bugfix: Totalcount could throw error because of ambigious columnname.
* Bugfix: Set pages to correct values when infinite scroll is activated.
* Bugfix: Fix behat test.

## Version 1.9.6 (2024011201)
* Bugfix: Automatic tests are running correctly

## Version 1.9.5 (2024011200)
* Improvement: Filter generation in large tables is much faster and more efficient
* Improvement: Filters now show a count of hits
* Improvement: Hoursfilter: Full hours can be extracted from a unix timestamp in postgres, mysql & mariadb DBs

## Version 1.9.4 (2024010600)
* Bugfix: Minlength implementation broke changing sites with textinput.

## Version 1.9.3 (2023122000)
* Improvement: Add class wbtablefilter-columnname to each filter-div, so we can hide them with CSS.
* Bugfix: Fix some Github actions (mustache templates).

## Version 1.9.2 (2023121400)
* Bugfix: Localize Demo strings in German #38
* Bugfix: Delete unneeded and conflicting CSS #34

## Version 1.9.1 (2023121100)
* Improvement: Styling of search and sort icons.
* Bugfix: Normal size of sorting icon (A->Z).

## Version 1.9.0 (2023120700)
* Improvement: Add Documentation about additional security "action_" methods.
* Improvement: Toggle search immediately after enter key pressed.
* Improvement: Update readme about search function enter key.
* Improvement: Large A->Z sort icon, hamburger icon for filters.

## Version 1.8.9 (2023120600)
* Bugfix: Revert wrong "fixes" that actually broke the new security with "action_"-prefix.
* Bugfix: Add missing capability strings.
* Bugfix: Add "action_" to rownumberperpage function.

## Version 1.8.8 (2023120501)
* Bugfix: Check "real" method names including "_action".
* Bugfix: Fix behat.

## Version 1.8.7 (2023120500)
* Improvement: Additional security via "action_" prefix for methodnames that can be called via webservice actions.

## Version 1.8.6 (2023120400)
* Bugfix: Notifications and debug error if uniqueid contains any symbols other than ASCII alphanumeric characters, underlines and spaces.

## Version 1.8.5 (2023113001)
* Improvement: Better tests, some smaller improvement of UI.

## Version 1.8.4 (2023113000)
* Improvement: Add privacy class
* Improvement: Add view and actionbutton events for logging
* Improvement: Add requirelogin and requirecapability for more security
* Improvement: Additional automatic tests

## Version 1.8.3 (2023112700)
* Improvement: Added support for Moodle 4.3 and PHP 8.2.
* Improvement: Nicer strings for already set filters and language fix.
* Improvement: No unsanitized params in sql requests (#39).
* Bugfix: Restore possibility to show chosen filters and reset all filters.
* Bugfix: Fix search icon.
* Bugfix: Forget filter after reset.
* Bugfix: Fix click on reset button.
* Bugfix: Fix stale file.
* Bugfix: Fix for unscrollable page (and 4 failed behat test) under Moodle 4.3.
* Bugfix: More specific names in styles.css to avoid confusion (#34).

## Version 1.8.2 (2023112200)
* Improvement: Actionbutton now transmitting data from table and title for modal.
* Improvement: Add readme about formname and title.
* Bugfix: Fix string in demo.php.

## Version 1.8.1 (2023111300)
* Bugfix: Fix param definition in external services.
* Bugfix: Fix some namespaces.

## Version 1.8.0 (2023103100)
* Bugfix: Remove "zoom" selector from styles.css because of unintended consequences in mod_zoom plugin.

## Version 1.7.9 (2023101000)
* Bugfix: Do not show "&amp;" in filters but show normal "&".

## Version 1.7.8 (2023100900)
* Improvement: Re-enable filtering for "users" tab on demo page.
* Improvement: Use primary color for filter button.
* Improvement: Only show success notifications if there is a message.
* Improvement: Better alignment of search box.
* Improvement: Fix spaces between up and down sorting arrows.
* Bugfix: Fix sorting pseudo elements for older versions.
* Bugfix: Fix filter for escaped chars.
* Bugfix: Fix FontAwesome6 issues.
* Bugfix: Show search icon again and use primary text color for both search and sort icons.

## Version 1.7.7 (2023092101)
* Bugfix: Fix timefilters to work with count labels

## Version 1.7.6 (2023092100)
* New feature: GH-26 & GH-27 display current filter settings and delete on button click.
* Improvement: Hide search fields in 3/4 demo tables.
* Bugfix: GH-25 Bugfix: Sorting field only displayed when sorting columns selectable.
* Bugfix: GH-24 Fix for Moodle 4.2 FontAwesome sorting pseudo elements.
* Bugfix: Keep tables in modals scrollable after actionbutton execution.
* Bugfix: Prevent console error because of missing container element.

## Version 1.7.5 (2023091900)
* Bugfix: Allow for multiple values, comma separated values via filter.
* Bugfix: Sorting not working without sort component.

## Version 1.7.4 (2023091400)
* Bugfix: Fix infinitescroll.
* Bugfix: Fix bug where we didn't attach scroll to window.
* Bugfix: Fix PHPDocs.

## Version 1.7.3 (2023091300)
* Improvement: Code quality improvements and linting.
* Bugfix: Fixes for github actions (behat, mustache etc.).
* Bugfix: Fix search icon for Moodle 4.2.

## Version 1.7.2 (2023090800)
* New feature: Flexoverlap filter for timespan taking into account all kind of overlapping timespans.
* New feature: Search function within filters.
* Improvement: Display norecords message, when no records found in table.

## Version 1.7.1 (2023090600)
* Improvement: Github actions green again.
* Improvement: Add aria label to actionbutton icon.
* Improvement: Correction in readme.
* Improvement: Add title to icon in column.

## Version 1.7.0 (2023090100)
* Bugfix: str_replace causes exception if $match[0] not found.

## Version 1.6.9 (2023081100)
* Improvement: Move buttons, pagination, rowcount to top of table.
* Bugfix: Missing cache definitions.

## Version 1.6.6 (2023070500)
* Bugfix: Default sortorder on tableload now applying.
* Bugfix: Keep sortorder on change of sortcolumn.

## Version 1.6.5 (2023062900)
* New feature: Fulltext search in specific column using column:value (or "Column one":"value set" etc.) in searchfield.
* Bugfix: Applying URL search also for lazy load table.
* Bugfix: Display timespan filter only if records contain values in column of filter.
* Bugfix: Infinitescroll triggered at the bottom of the table.

## Version 1.6.4 (2023061600)
* Improvement: Behat test - adjust scenarios to support hidden by default filter panel on the "course" and "Infinite scroll"  tabs.
* Improvement: GitHub Code Checker: fix linting.

## Version 1.6.3 (2023061500)
* New feature: Possibility to hide filter buttons on initial load (filteronloadinactive).
* New feature: Displaying action buttons on top of table in case of infinite scroll.
* Bugfix: Infinitescroll now working on lazyout table.
* Bugfix: Datefilter query (Bug in 1.6.2.).

## Version 1.6.2 (2023060900)
* Bugfix: Fix bugs regarding URL searchParams on page which uses filter.

## Version 1.6.1 (2023060801)
* Bugfix: Fix bugs regarding labels for modals

## Version 1.6.0 (2023060800)
* Bugfix: Fix problem with fulltextsearch when adding bigint columns.

## Version 1.5.9 (2023060500)
* New feature: Filter for timespan, comparing two selected values (timespan) to two values of a record (i.e. startdate, enddate).

## Version 1.5.8 (2023052200)
* New feature: Localized Filter

## Version 1.5.7 (2023051700)
* New feature: Filter for columns with Unix timestamp.
* New feature: Applying filter, search and sort params via URL.
* New feature: Improved caching, especially for filters.
* Bugfix: Tableheadercheckbox selecting all checkboxes in multiple table.
* Bugfix: Infinitescroll.
* Bugfix: Checkbox in card display.

## Version 1.5.6 (2023042400)
* New feature: Keeping last (current) sorting on reload.
* New feature: Sortorder button and sorting select synchronized with tableheader sorting.
* New feature: Keeping value for number of rows displayed in select on table reload.
* New feature: Tablehash-cash unique for each user and tableid.

## Version 1.5.5 (2023042000)
* New feature: Displaying multiple tables in tabs on demo page.
* New feature: Added selection-mandatory property and function to actionbuttons to define if an actionbutton triggers action without elements selected.
* New feature: Actionbutton not triggering modal can treat data of selected elements and transmit multiple calls.
* Bugfix: Tableheader row display with z-index displaying on top level of table.
* Bugfix: Tableheader icons for sorting changed descending and ascending order.
* Bugfix: Tableheader highlighting default sortcolumn and sortorder.
* Bugfix: Tableheader click on columnname triggers sorting only for columnnames defined as sortable.

## Version 1.5.4 (2023041300)
* New feature: change number of rows in pagination mode.

## Version 1.5.3 (2023040600)
* New feature: Added new form functionality.
* New feature: Added new checkbox functionality.
* Bugfix: Fixed aria-label strings.
* Bugfix: Use a dot to concatenate (plus sign is JS notation).
* Bugfix: Fixed action buttons logic (added nomodal flag).
* Improvement: Use cache instead of encoded table to improve security and performance.
* Improvement: Renamed function to instantiate_from_tablecache_hash.

## Version 1.5.2 (2023032100)
* Bugfix: Pagination fixed.

## Version 1.5.1 (2023031300)
* Improvement: Allow value "0" as filter option (== null isstead of "empty" check).

## Version 1.5.0 (2023030900)
* Bugfix: Fix JS error on reloadAllTables.
* Improvement: Better error message on sql error.

## Version 1.4.9 (2023030100)
* Improvement: Show error when sql fails.

## Version 1.4.8 (2023022800)
* Improvement: Icon in front of action button label via template.
* Improvement: Define baseurl only in test.php (not in download.php).
* Improvement: No automatic checkboxes during downloading.
* Bugfix: Fix warning on download if $jsonobject is empty.

## Version 1.4.7 (2023022000)
* Improvement: Fix countlabel string.
* Improvement: add reloadAllTables function.
* Improvement: filter js less verbose.
* Improvement: Add special treatment for JSON objects (e.g. for teachers).
* Improvement: If there is nothing to filter, we don't show the filter.
* Improvement: Documentation for explode and JSON features for filters.
* Improvement: Make sure data-id is present in dom. We need it for a couple of operations.
* Improvement: Layout - smaller filter column.
* Improvement: Add a few identifiers for table & rows.
* Improvement: make actionbutton more robust.
* Improvement: add cardsort property to hide or unhide special sort element.
* Bugfix: fix filter with multiple tables on one page.
* Bugfix: fix row enumerations being correct as well as row ID.
* Bugfix: small fix to avoid overlapping footer.
* Bugfix: Fixed and improved sorting.
* Bugfix: fix filter for int & postgres.

## Version 1.4.6 (2023012800)
* New feature: Add the "addcheckboxes functionality" with configurable action.

## Version 1.4.5 (2023012600)
* Improvement: Improved layout and styling for filter.
* Improvement: Better CSS for cards view.
* Improvement: New export param 'shoppingcartisavailable' for templates - so shopping cart plugin is optional.
* Bugfix: Fixed bug with component of renderer (must be 'local_wunderbyte_table').

## Version 1.4.4 (2023011200)
* Improvement: Improved layout and styling.
* Improvement: Code quality.

## Version 1.4.3 (2022121500)
* Bugfix: Some changes due to deprecation waringing.

## Version 1.4.2 (2022120500)
* Improvement: Some layout and design changes.

## Version 1.4.1
* Improvement: Improved styling of sorting buttons and layout.
* Bugfix: Fixed baseurl handling to fix download which didn't work in modal.
* Bugfix: Fixed lazyout on test.php.

## Version 1.4.0
* New feature: New possibility to turn infinite scroll on and off.
* New feature: New possibility to turn labels and code buttons on and off.
* Improvement: Better export (print) functionality.
* Improvement: Don't hide table on reload.
* Improvement: Sticky header and new sorting icons, new toggler.
* Improvement: Improved code quality (linting).
* Bugfix: Many minor bugfixes.

## Version 1.3.2 (2022101000)
* New feature: New export (print) functionality.

## Version 1.3.1 (2022092200)
* Bugfix: Sorting of non sql column caught now.

## Version 1.3.0 (2022091900)
* Bugfix: Fix scrolling bug.

## Version 1.2.6 (2022091500)
* Bugfix: Fix incorrectly implemented optional values, move to required.
* Bugfix: Fix issue #1, missing cached table string.

## Version 1.2.5 (2022082901)
* Fix infinite scroll on some themes

## Version 1.2.4 (2022082900)
* Work on templates and consistency
* Fix localized column headers
* Add possibility to show reload button
* Numeric filters can't have wildcards anymore

## Version 1.2.1 (2022081800)
* Clarify container structure for generalical ajax reload (pages, infinite scroll, filtering) and support for multiple table formats in one project.

## Version 1.2.0 (2022080900)
* Introduce fulltext search, filter and sort

## Version 1.1.8 (2022050400)
* Improvement: Improved code quality

## Version 1.1.7 (2022042100)
* Bugfix: Fix nolazyout function

## Version 1.1.6 (2022041800)
* Improvement: No login required for using lazyloading of Wunderbyte Table
